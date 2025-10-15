const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Room = require('../models/Room');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify token
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// ==================== CREATE ROOM ====================
router.post('/create', authMiddleware, async (req, res) => {
    try {
        const { gameType, category, maxPlayers, settings } = req.body;
        
        // Generate unique code
        const code = await Room.generateCode();
        
        // Create room
        const room = new Room({
            code,
            hostId: req.user._id,
            gameType: gameType || 'truth-or-dare',
            category: category || 'normal',
            maxPlayers: maxPlayers || 10,
            settings: settings || {}
        });
        
        await room.save();
        
        // Update user stats
        req.user.roomsCreated += 1;
        await req.user.save();
        
        res.status(201).json({
            message: 'Room created successfully',
            room: {
                code: room.code,
                hostId: room.hostId,
                gameType: room.gameType,
                category: room.category,
                maxPlayers: room.maxPlayers,
                players: room.players,
                status: room.status,
                settings: room.settings
            }
        });
        
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({ error: 'Failed to create room' });
    }
});

// ==================== JOIN ROOM ====================
router.post('/join', authMiddleware, async (req, res) => {
    try {
        const { code } = req.body;
        
        if (!code) {
            return res.status(400).json({ error: 'Room code is required' });
        }
        
        // Find room
        const room = await Room.findOne({ code, status: 'waiting' });
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found or already started' });
        }
        
        // Check if room is full
        if (room.players.length >= room.maxPlayers) {
            return res.status(400).json({ error: 'Room is full' });
        }
        
        // Check if player already in room
        const alreadyInRoom = room.players.some(
            p => p.userId.toString() === req.user._id.toString()
        );
        
        if (alreadyInRoom) {
            return res.status(400).json({ error: 'You are already in this room' });
        }
        
        res.json({
            message: 'Room found',
            room: {
                code: room.code,
                hostId: room.hostId,
                gameType: room.gameType,
                category: room.category,
                maxPlayers: room.maxPlayers,
                currentPlayers: room.players.length,
                players: room.players.map(p => ({
                    username: p.username,
                    avatar: p.avatar,
                    isHost: p.isHost,
                    isReady: p.isReady
                })),
                status: room.status
            }
        });
        
    } catch (error) {
        console.error('Join room error:', error);
        res.status(500).json({ error: 'Failed to join room' });
    }
});

// ==================== GET ROOM INFO ====================
router.get('/:code', authMiddleware, async (req, res) => {
    try {
        const room = await Room.findOne({ code: req.params.code });
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        res.json({
            room: {
                code: room.code,
                hostId: room.hostId,
                gameType: room.gameType,
                category: room.category,
                maxPlayers: room.maxPlayers,
                players: room.players.map(p => ({
                    username: p.username,
                    avatar: p.avatar,
                    isHost: p.isHost,
                    isReady: p.isReady
                })),
                status: room.status,
                settings: room.settings,
                createdAt: room.createdAt
            }
        });
        
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({ error: 'Failed to get room info' });
    }
});

// ==================== LEAVE ROOM ====================
router.post('/leave', authMiddleware, async (req, res) => {
    try {
        const { code } = req.body;
        
        const room = await Room.findOne({ code });
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        await room.removePlayer(req.user._id);
        
        res.json({ message: 'Left room successfully' });
        
    } catch (error) {
        console.error('Leave room error:', error);
        res.status(500).json({ error: 'Failed to leave room' });
    }
});

// ==================== START GAME ====================
router.post('/start', authMiddleware, async (req, res) => {
    try {
        const { code } = req.body;
        
        const room = await Room.findOne({ code });
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        // Check if user is host
        if (room.hostId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Only the host can start the game' });
        }
        
        await room.startGame();
        
        res.json({ 
            message: 'Game started',
            room: {
                code: room.code,
                status: room.status,
                startedAt: room.startedAt
            }
        });
        
    } catch (error) {
        console.error('Start game error:', error);
        res.status(500).json({ 
            error: error.message || 'Failed to start game' 
        });
    }
});

module.exports = router;
