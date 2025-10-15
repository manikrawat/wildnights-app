const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    username: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: '😎'
    },
    socketId: {
        type: String,
        required: true
    },
    isHost: {
        type: Boolean,
        default: false
    },
    joinedAt: {
        type: Date,
        default: Date.now
    },
    isReady: {
        type: Boolean,
        default: false
    }
});

const roomSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        length: 6
    },
    hostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    players: [playerSchema],
    maxPlayers: {
        type: Number,
        default: 10,
        min: 2,
        max: 10
    },
    gameType: {
        type: String,
        enum: ['truth-or-dare', 'never-have-i-ever', 'most-likely-to', 'finish-sentence', 'would-you-rather', 'are-you-smarter', 'joker'],
        default: 'truth-or-dare'
    },
    category: {
        type: String,
        enum: ['normal', 'couple', 'party', 'spicy'],
        default: 'normal'
    },
    status: {
        type: String,
        enum: ['waiting', 'playing', 'finished'],
        default: 'waiting'
    },
    settings: {
        privateRoom: {
            type: Boolean,
            default: false
        },
        allowSpectators: {
            type: Boolean,
            default: true
        },
        timerEnabled: {
            type: Boolean,
            default: true
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    startedAt: {
        type: Date
    },
    endedAt: {
        type: Date
    }
});

// Generate unique 6-digit room code
roomSchema.statics.generateCode = async function() {
    let code;
    let exists = true;
    
    while (exists) {
        // Generate 6-digit code
        code = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Check if code already exists
        const room = await this.findOne({ code, status: { $ne: 'finished' } });
        exists = !!room;
    }
    
    return code;
};

// Add player to room
roomSchema.methods.addPlayer = function(user, socketId, isHost = false) {
    if (this.players.length >= this.maxPlayers) {
        throw new Error('Room is full');
    }
    
    const player = {
        userId: user._id,
        username: user.username,
        avatar: user.avatar,
        socketId,
        isHost
    };
    
    this.players.push(player);
    return this.save();
};

// Remove player from room
roomSchema.methods.removePlayer = function(userId) {
    this.players = this.players.filter(p => p.userId.toString() !== userId.toString());
    
    // If host left, assign new host
    if (this.players.length > 0 && !this.players.some(p => p.isHost)) {
        this.players[0].isHost = true;
        this.hostId = this.players[0].userId;
    }
    
    // If no players left, mark room as finished
    if (this.players.length === 0) {
        this.status = 'finished';
        this.endedAt = Date.now();
    }
    
    return this.save();
};

// Start game
roomSchema.methods.startGame = function() {
    if (this.players.length < 2) {
        throw new Error('Need at least 2 players to start');
    }
    
    this.status = 'playing';
    this.startedAt = Date.now();
    return this.save();
};

module.exports = mongoose.model('Room', roomSchema);
