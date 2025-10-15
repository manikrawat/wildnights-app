const Room = require('./models/Room');
const User = require('./models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

module.exports = (io) => {
    // Store active connections
    const userSockets = new Map(); // userId -> socketId
    
    io.on('connection', (socket) => {
        console.log('🔌 New client connected:', socket.id);
        
        // ==================== AUTHENTICATE ====================
        socket.on('authenticate', async (token) => {
            try {
                const decoded = jwt.verify(token, JWT_SECRET);
                const user = await User.findById(decoded.id);
                
                if (!user) {
                    socket.emit('auth_error', { error: 'User not found' });
                    return;
                }
                
                socket.userId = user._id.toString();
                socket.username = user.username;
                socket.avatar = user.avatar;
                userSockets.set(socket.userId, socket.id);
                
                socket.emit('authenticated', { 
                    userId: user._id,
                    username: user.username 
                });
                
                console.log('✅ User authenticated:', user.username);
                
            } catch (error) {
                console.error('❌ Auth error:', error);
                socket.emit('auth_error', { error: 'Invalid token' });
            }
        });
        
        // ==================== JOIN ROOM ====================
        socket.on('join_room', async (data) => {
            try {
                const { code, userId } = data;
                
                if (!socket.userId) {
                    socket.emit('error', { error: 'Not authenticated' });
                    return;
                }
                
                // Find room
                const room = await Room.findOne({ code, status: 'waiting' });
                
                if (!room) {
                    socket.emit('error', { error: 'Room not found' });
                    return;
                }
                
                // Check if full
                if (room.players.length >= room.maxPlayers) {
                    socket.emit('error', { error: 'Room is full' });
                    return;
                }
                
                // Get user
                const user = await User.findById(userId);
                
                if (!user) {
                    socket.emit('error', { error: 'User not found' });
                    return;
                }
                
                // Add player to room
                const isHost = room.players.length === 0;
                await room.addPlayer(user, socket.id, isHost);
                
                // Join socket room
                socket.join(code);
                socket.currentRoom = code;
                
                // Notify all players
                const updatedRoom = await Room.findOne({ code });
                io.to(code).emit('room_updated', {
                    players: updatedRoom.players.map(p => ({
                        userId: p.userId,
                        username: p.username,
                        avatar: p.avatar,
                        isHost: p.isHost,
                        isReady: p.isReady
                    })),
                    playerCount: updatedRoom.players.length
                });
                
                // Send join confirmation
                socket.emit('joined_room', {
                    code: room.code,
                    isHost,
                    players: updatedRoom.players.map(p => ({
                        userId: p.userId,
                        username: p.username,
                        avatar: p.avatar,
                        isHost: p.isHost,
                        isReady: p.isReady
                    }))
                });
                
                // Notify others
                socket.to(code).emit('player_joined', {
                    username: user.username,
                    avatar: user.avatar,
                    playerCount: updatedRoom.players.length
                });
                
                console.log(`✅ ${user.username} joined room ${code}`);
                
            } catch (error) {
                console.error('❌ Join room error:', error);
                socket.emit('error', { error: error.message });
            }
        });
        
        // ==================== LEAVE ROOM ====================
        socket.on('leave_room', async () => {
            try {
                if (!socket.currentRoom || !socket.userId) return;
                
                const room = await Room.findOne({ code: socket.currentRoom });
                
                if (room) {
                    await room.removePlayer(socket.userId);
                    
                    // Notify others
                    socket.to(socket.currentRoom).emit('player_left', {
                        username: socket.username,
                        playerCount: room.players.length
                    });
                    
                    // Update room
                    const updatedRoom = await Room.findOne({ code: socket.currentRoom });
                    if (updatedRoom) {
                        io.to(socket.currentRoom).emit('room_updated', {
                            players: updatedRoom.players.map(p => ({
                                userId: p.userId,
                                username: p.username,
                                avatar: p.avatar,
                                isHost: p.isHost,
                                isReady: p.isReady
                            })),
                            playerCount: updatedRoom.players.length,
                            hostId: updatedRoom.hostId
                        });
                    }
                }
                
                socket.leave(socket.currentRoom);
                socket.currentRoom = null;
                
                console.log(`👋 ${socket.username} left room`);
                
            } catch (error) {
                console.error('❌ Leave room error:', error);
            }
        });
        
        // ==================== TOGGLE READY ====================
        socket.on('toggle_ready', async () => {
            try {
                if (!socket.currentRoom || !socket.userId) return;
                
                const room = await Room.findOne({ code: socket.currentRoom });
                
                if (room) {
                    const player = room.players.find(p => p.userId.toString() === socket.userId);
                    
                    if (player) {
                        player.isReady = !player.isReady;
                        await room.save();
                        
                        // Notify all
                        io.to(socket.currentRoom).emit('room_updated', {
                            players: room.players.map(p => ({
                                userId: p.userId,
                                username: p.username,
                                avatar: p.avatar,
                                isHost: p.isHost,
                                isReady: p.isReady
                            })),
                            playerCount: room.players.length
                        });
                        
                        console.log(`${socket.username} ready status: ${player.isReady}`);
                    }
                }
            } catch (error) {
                console.error('❌ Toggle ready error:', error);
            }
        });
        
        // ==================== KICK PLAYER ====================
        socket.on('kick_player', async (targetUserId) => {
            try {
                if (!socket.currentRoom || !socket.userId) return;
                
                const room = await Room.findOne({ code: socket.currentRoom });
                
                if (!room) return;
                
                // Check if requester is host
                if (room.hostId.toString() !== socket.userId) {
                    socket.emit('error', { error: 'Only host can kick players' });
                    return;
                }
                
                // Find target player
                const targetPlayer = room.players.find(p => p.userId.toString() === targetUserId);
                
                if (!targetPlayer) return;
                
                // Remove player
                await room.removePlayer(targetUserId);
                
                // Notify kicked player
                const targetSocketId = targetPlayer.socketId;
                io.to(targetSocketId).emit('kicked', { 
                    message: 'You have been kicked from the room' 
                });
                
                // Notify others
                socket.to(socket.currentRoom).emit('player_kicked', {
                    username: targetPlayer.username
                });
                
                // Update room
                const updatedRoom = await Room.findOne({ code: socket.currentRoom });
                if (updatedRoom) {
                    io.to(socket.currentRoom).emit('room_updated', {
                        players: updatedRoom.players.map(p => ({
                            userId: p.userId,
                            username: p.username,
                            avatar: p.avatar,
                            isHost: p.isHost,
                            isReady: p.isReady
                        })),
                        playerCount: updatedRoom.players.length
                    });
                }
                
                console.log(`🚫 ${targetPlayer.username} kicked from room`);
                
            } catch (error) {
                console.error('❌ Kick player error:', error);
            }
        });
        
        // ==================== START GAME ====================
        socket.on('start_game', async () => {
            try {
                if (!socket.currentRoom || !socket.userId) return;
                
                const room = await Room.findOne({ code: socket.currentRoom });
                
                if (!room) return;
                
                // Check if requester is host
                if (room.hostId.toString() !== socket.userId) {
                    socket.emit('error', { error: 'Only host can start the game' });
                    return;
                }
                
                // Start game
                await room.startGame();
                
                // Notify all players
                io.to(socket.currentRoom).emit('game_started', {
                    gameType: room.gameType,
                    category: room.category,
                    players: room.players.map(p => ({
                        userId: p.userId,
                        username: p.username,
                        avatar: p.avatar
                    }))
                });
                
                console.log(`🎮 Game started in room ${socket.currentRoom}`);
                
            } catch (error) {
                console.error('❌ Start game error:', error);
                socket.emit('error', { error: error.message });
            }
        });
        
        // ==================== SEND CHAT MESSAGE ====================
        socket.on('chat_message', (message) => {
            if (!socket.currentRoom || !socket.username) return;
            
            io.to(socket.currentRoom).emit('chat_message', {
                username: socket.username,
                avatar: socket.avatar,
                message,
                timestamp: Date.now()
            });
        });
        
        // ==================== DISCONNECT ====================
        socket.on('disconnect', async () => {
            console.log('🔌 Client disconnected:', socket.id);
            
            if (socket.userId) {
                userSockets.delete(socket.userId);
            }
            
            // Auto-leave room on disconnect
            if (socket.currentRoom && socket.userId) {
                try {
                    const room = await Room.findOne({ code: socket.currentRoom });
                    
                    if (room) {
                        await room.removePlayer(socket.userId);
                        
                        socket.to(socket.currentRoom).emit('player_left', {
                            username: socket.username,
                            playerCount: room.players.length
                        });
                        
                        const updatedRoom = await Room.findOne({ code: socket.currentRoom });
                        if (updatedRoom) {
                            io.to(socket.currentRoom).emit('room_updated', {
                                players: updatedRoom.players.map(p => ({
                                    userId: p.userId,
                                    username: p.username,
                                    avatar: p.avatar,
                                    isHost: p.isHost,
                                    isReady: p.isReady
                                })),
                                playerCount: updatedRoom.players.length,
                                hostId: updatedRoom.hostId
                            });
                        }
                    }
                } catch (error) {
                    console.error('Error handling disconnect:', error);
                }
            }
        });
    });
};
