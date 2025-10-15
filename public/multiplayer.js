// ========================================
// MULTIPLAYER SYSTEM
// ========================================

console.log('👥 multiplayer.js loaded!');

class MultiplayerManager {
    constructor() {
        this.roomCode = null;
        this.isHost = false;
        this.players = [];
        this.currentPlayer = null;
        this.teams = { boys: [], girls: [], couples: [], singles: [] };
        this.leaderboard = [];
        this.mode = 'solo'; // 'solo', 'multiplayer', 'team', 'passphone'
        
        this.init();
    }
    
    init() {
        console.log('🎮 Multiplayer Manager initialized');
    }
    
    // Generate Room Code
    generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        this.roomCode = code;
        console.log('🔑 Room code generated:', code);
        return code;
    }
    
    // Create Room
    createRoom(playerName, mode = 'multiplayer') {
        this.generateRoomCode();
        this.isHost = true;
        this.mode = mode;
        
        this.currentPlayer = {
            id: this.generatePlayerId(),
            name: playerName,
            score: 0,
            isHost: true,
            team: null,
            avatar: this.getRandomAvatar()
        };
        
        this.players.push(this.currentPlayer);
        
        // Save to localStorage for persistence
        this.saveRoomState();
        
        console.log('🏠 Room created:', this.roomCode, 'Mode:', mode);
        return this.roomCode;
    }
    
    // Join Room
    joinRoom(roomCode, playerName) {
        this.roomCode = roomCode.toUpperCase();
        this.isHost = false;
        
        this.currentPlayer = {
            id: this.generatePlayerId(),
            name: playerName,
            score: 0,
            isHost: false,
            team: null,
            avatar: this.getRandomAvatar()
        };
        
        // In a real implementation, this would connect to a server
        // For now, we'll use localStorage for demo
        const roomData = this.loadRoomState();
        if (roomData) {
            this.players = roomData.players;
            this.mode = roomData.mode;
        }
        
        this.players.push(this.currentPlayer);
        this.saveRoomState();
        
        console.log('🚪 Joined room:', roomCode);
        return true;
    }
    
    // Generate Player ID
    generatePlayerId() {
        return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    // Get Random Avatar
    getRandomAvatar() {
        const avatars = ['😎', '🤠', '🥳', '😈', '🤓', '😇', '🥸', '🤩', '🥰', '😺'];
        return avatars[Math.floor(Math.random() * avatars.length)];
    }
    
    // Add Player to Team
    assignToTeam(playerId, teamName) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.team = teamName;
            if (this.teams[teamName]) {
                this.teams[teamName].push(player);
            }
            this.saveRoomState();
            console.log('🎯 Player assigned to team:', teamName);
        }
    }
    
    // Update Score
    updateScore(playerId, points) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.score += points;
            this.updateLeaderboard();
            this.saveRoomState();
            console.log('📊 Score updated:', player.name, player.score);
        }
    }
    
    // Update Leaderboard
    updateLeaderboard() {
        this.leaderboard = [...this.players].sort((a, b) => b.score - a.score);
    }
    
    // Get Team Scores
    getTeamScores() {
        const scores = {};
        for (const [teamName, members] of Object.entries(this.teams)) {
            scores[teamName] = members.reduce((sum, player) => sum + player.score, 0);
        }
        return scores;
    }
    
    // Pass Phone Mode - Get Next Player
    getNextPlayer() {
        if (this.mode !== 'passphone') return null;
        
        const currentIndex = this.players.findIndex(p => p.id === this.currentPlayer.id);
        const nextIndex = (currentIndex + 1) % this.players.length;
        this.currentPlayer = this.players[nextIndex];
        
        this.saveRoomState();
        console.log('📱 Passing phone to:', this.currentPlayer.name);
        return this.currentPlayer;
    }
    
    // Save Room State to localStorage
    saveRoomState() {
        const state = {
            roomCode: this.roomCode,
            players: this.players,
            teams: this.teams,
            mode: this.mode,
            currentPlayer: this.currentPlayer
        };
        localStorage.setItem(`room_${this.roomCode}`, JSON.stringify(state));
    }
    
    // Load Room State from localStorage
    loadRoomState() {
        if (!this.roomCode) return null;
        const data = localStorage.getItem(`room_${this.roomCode}`);
        return data ? JSON.parse(data) : null;
    }
    
    // Generate QR Code URL
    generateQRCodeURL() {
        if (!this.roomCode) return null;
        const joinURL = `${window.location.origin}/join?room=${this.roomCode}`;
        // Using QR code API
        return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(joinURL)}`;
    }
    
    // Leave Room
    leaveRoom() {
        if (this.roomCode) {
            const roomData = this.loadRoomState();
            if (roomData) {
                roomData.players = roomData.players.filter(p => p.id !== this.currentPlayer.id);
                localStorage.setItem(`room_${this.roomCode}`, JSON.stringify(roomData));
            }
        }
        
        this.roomCode = null;
        this.players = [];
        this.currentPlayer = null;
        this.isHost = false;
        console.log('👋 Left room');
    }
}

// Power-ups System
class PowerUpManager {
    constructor() {
        this.powerUps = {
            timeExtension: { name: '+10 Seconds', icon: '⏰', uses: 3 },
            skipQuestion: { name: 'Skip Question', icon: '⏭️', uses: 2 },
            doubleOrNothing: { name: 'Double or Nothing', icon: '🎲', uses: 1 },
            freezeTime: { name: 'Freeze Time', icon: '❄️', uses: 1 }
        };
        
        this.usedPowerUps = {
            timeExtension: 0,
            skipQuestion: 0,
            doubleOrNothing: 0,
            freezeTime: 0
        };
    }
    
    canUsePowerUp(type) {
        return this.usedPowerUps[type] < this.powerUps[type].uses;
    }
    
    usePowerUp(type) {
        if (!this.canUsePowerUp(type)) {
            console.warn('❌ No uses left for:', type);
            return false;
        }
        
        this.usedPowerUps[type]++;
        console.log('⚡ Power-up used:', type);
        
        // Show effect
        const powerUp = this.powerUps[type];
        if (window.effects) {
            window.effects.showPowerUp(powerUp.name, powerUp.icon);
        }
        
        return true;
    }
    
    getRemainingUses(type) {
        return this.powerUps[type].uses - this.usedPowerUps[type];
    }
    
    reset() {
        this.usedPowerUps = {
            timeExtension: 0,
            skipQuestion: 0,
            doubleOrNothing: 0,
            freezeTime: 0
        };
    }
}

// UI Helpers
function showMultiplayerUI() {
    const ui = document.createElement('div');
    ui.id = 'multiplayerUI';
    ui.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 20px;
        border-radius: 15px;
        z-index: 10000;
        min-width: 250px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    `;
    
    ui.innerHTML = `
        <h3 style="margin: 0 0 15px 0; font-size: 1.2rem;">
            🎮 Multiplayer
        </h3>
        <div id="multiplayerContent"></div>
    `;
    
    document.body.appendChild(ui);
    return ui;
}

function updateMultiplayerUI(multiplayer) {
    const content = document.getElementById('multiplayerContent');
    if (!content) return;
    
    const players = multiplayer.players.map(p => `
        <div style="display: flex; align-items: center; margin: 10px 0; padding: 10px; background: rgba(255, 255, 255, 0.1); border-radius: 8px;">
            <span style="font-size: 1.5rem; margin-right: 10px;">${p.avatar}</span>
            <div style="flex: 1;">
                <div style="font-weight: bold;">${p.name} ${p.isHost ? '👑' : ''}</div>
                <div style="font-size: 0.8rem; opacity: 0.7;">Score: ${p.score}</div>
            </div>
            ${p.team ? `<span class="team-badge ${p.team}">${p.team}</span>` : ''}
        </div>
    `).join('');
    
    content.innerHTML = `
        <div style="margin-bottom: 15px; font-size: 0.9rem; opacity: 0.8;">
            Room Code: <strong style="font-size: 1.2rem; color: #4ECDC4;">${multiplayer.roomCode}</strong>
        </div>
        <div style="max-height: 300px; overflow-y: auto;">
            ${players}
        </div>
    `;
}

function showLeaderboard(multiplayer) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10001;
    `;
    
    const board = multiplayer.leaderboard.map((player, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        return `
            <div style="display: flex; align-items: center; margin: 15px 0; padding: 15px; background: rgba(255, 255, 255, 0.1); border-radius: 10px;">
                <span style="font-size: 2rem; margin-right: 15px;">${medal}</span>
                <span style="font-size: 1.5rem; margin-right: 15px;">${player.avatar}</span>
                <div style="flex: 1;">
                    <div style="font-size: 1.2rem; font-weight: bold;">${player.name}</div>
                </div>
                <div style="font-size: 1.5rem; font-weight: bold; color: #FFD700;">${player.score}</div>
            </div>
        `;
    }).join('');
    
    overlay.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; border-radius: 20px; max-width: 500px; width: 90%;">
            <h2 style="text-align: center; color: white; margin-bottom: 30px; font-size: 2.5rem;">🏆 LEADERBOARD</h2>
            <div style="color: white;">${board}</div>
            <button onclick="this.parentElement.parentElement.remove()" style="width: 100%; margin-top: 20px; padding: 15px; background: white; color: #667eea; border: none; border-radius: 10px; font-size: 1.2rem; font-weight: bold; cursor: pointer;">
                Close
            </button>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

// Initialize Global Systems
window.multiplayer = new MultiplayerManager();
window.powerUps = new PowerUpManager();

console.log('✅ Multiplayer system ready!');
