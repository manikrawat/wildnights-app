// Check authentication
const token = localStorage.getItem('authToken');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token || !user.id) {
    window.location.href = '/signin.html';
}

// Display user info
document.getElementById('username').textContent = user.username;
document.getElementById('userAvatar').textContent = user.avatar || '😎';

// Socket.io connection
const socket = io({
    auth: {
        token: token
    }
});

let currentRoom = null;
let isHost = false;

// Socket event listeners
socket.on('connect', () => {
    console.log('✅ Connected to server');
    socket.emit('authenticate', token);
});

socket.on('authenticated', (data) => {
    console.log('✅ Authenticated:', data.username);
});

socket.on('auth_error', (data) => {
    console.error('❌ Auth error:', data.error);
    alert('Authentication failed. Please login again.');
    logout();
});

socket.on('joined_room', (data) => {
    console.log('✅ Joined room:', data);
    currentRoom = data.code;
    isHost = data.isHost;
    
    showWaitingRoom(data);
});

socket.on('room_updated', (data) => {
    console.log('🔄 Room updated:', data);
    updatePlayersList(data.players);
    document.getElementById('playerCount').textContent = data.playerCount;
    
    // Update host status
    if (data.hostId === user.id) {
        isHost = true;
        document.getElementById('startBtn').style.display = 'block';
    }
});

socket.on('player_joined', (data) => {
    console.log('👋 Player joined:', data.username);
    addChatMessage('System', `${data.username} joined the room`);
});

socket.on('player_left', (data) => {
    console.log('👋 Player left:', data.username);
    addChatMessage('System', `${data.username} left the room`);
});

socket.on('player_kicked', (data) => {
    addChatMessage('System', `${data.username} was kicked from the room`);
});

socket.on('kicked', (data) => {
    alert(data.message);
    leaveRoom();
});

socket.on('game_started', (data) => {
    console.log('🎮 Game started!', data);
    // Redirect to appropriate game page
    const gameUrls = {
        'truth-or-dare': '/index.html',
        'never-have-i-ever': '/nhie.html',
        'most-likely-to': '/most-likely-to.html',
        'finish-sentence': '/finish-sentence.html',
        'would-you-rather': '/would-you-rather.html',
        'are-you-smarter': '/are-you-smarter.html',
        'joker': '/joker.html'
    };
    
    window.location.href = gameUrls[data.gameType] || '/games.html';
});

socket.on('chat_message', (data) => {
    addChatMessage(data.username, data.message, data.avatar);
});

socket.on('error', (data) => {
    console.error('❌ Error:', data.error);
    alert(data.error);
});

// ==================== FUNCTIONS ====================

function showCreateRoom() {
    document.getElementById('createRoomModal').classList.add('active');
}

function closeCreateRoom() {
    document.getElementById('createRoomModal').classList.remove('active');
}

function showJoinRoom() {
    document.getElementById('joinRoomModal').classList.add('active');
}

function closeJoinRoom() {
    document.getElementById('joinRoomModal').classList.remove('active');
}

async function createRoom() {
    const gameType = document.getElementById('gameType').value;
    const category = document.getElementById('category').value;
    const maxPlayers = parseInt(document.getElementById('maxPlayers').value);
    
    try {
        const response = await fetch(`${API_URL}/rooms/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                gameType,
                category,
                maxPlayers
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            closeCreateRoom();
            
            // Join the room via socket
            socket.emit('join_room', {
                code: data.room.code,
                userId: user.id
            });
            
            // Update UI
            document.getElementById('displayRoomCode').textContent = data.room.code;
            document.getElementById('displayGameType').textContent = formatGameType(gameType);
            document.getElementById('displayCategory').textContent = category.charAt(0).toUpperCase() + category.slice(1);
            document.getElementById('maxPlayerCount').textContent = maxPlayers;
            
        } else {
            alert(data.error || 'Failed to create room');
        }
    } catch (error) {
        console.error('Create room error:', error);
        alert('Network error. Please try again.');
    }
}

async function joinRoom() {
    const code = document.getElementById('roomCode').value;
    
    if (code.length !== 6) {
        alert('Please enter a valid 6-digit room code');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/rooms/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ code })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            closeJoinRoom();
            
            // Join the room via socket
            socket.emit('join_room', {
                code: code,
                userId: user.id
            });
            
            // Update UI
            document.getElementById('displayRoomCode').textContent = code;
            document.getElementById('displayGameType').textContent = formatGameType(data.room.gameType);
            document.getElementById('displayCategory').textContent = data.room.category.charAt(0).toUpperCase() + data.room.category.slice(1);
            document.getElementById('playerCount').textContent = data.room.currentPlayers;
            document.getElementById('maxPlayerCount').textContent = data.room.maxPlayers;
            
        } else {
            alert(data.error || 'Failed to join room');
        }
    } catch (error) {
        console.error('Join room error:', error);
        alert('Network error. Please try again.');
    }
}

function showWaitingRoom(data) {
    document.getElementById('lobbyScreen').classList.remove('active');
    document.getElementById('waitingRoomScreen').classList.add('active');
    
    document.getElementById('displayRoomCode').textContent = data.code;
    
    if (isHost) {
        document.getElementById('startBtn').style.display = 'block';
    }
    
    updatePlayersList(data.players);
}

function updatePlayersList(players) {
    const playersGrid = document.getElementById('playersGrid');
    playersGrid.innerHTML = '';
    
    players.forEach(player => {
        const playerCard = document.createElement('div');
        playerCard.className = 'player-card';
        
        if (player.isHost) {
            playerCard.classList.add('host');
        }
        
        if (player.isReady) {
            playerCard.classList.add('ready');
        }
        
        playerCard.innerHTML = `
            <div class="player-avatar">${player.avatar}</div>
            <div class="player-name">${player.username}</div>
            ${player.isHost ? '<div class="player-badge">👑 Host</div>' : ''}
            ${player.isReady ? '<div class="player-badge">✓ Ready</div>' : ''}
            ${isHost && !player.isHost ? `<button class="kick-btn" onclick="kickPlayer('${player.userId}')">×</button>` : ''}
        `;
        
        playersGrid.appendChild(playerCard);
    });
}

function toggleReady() {
    socket.emit('toggle_ready');
    const readyBtn = document.getElementById('readyBtn');
    readyBtn.classList.toggle('active');
    
    if (readyBtn.classList.contains('active')) {
        readyBtn.textContent = '✓ Ready';
    } else {
        readyBtn.textContent = 'Ready';
    }
}

function kickPlayer(userId) {
    if (confirm('Are you sure you want to kick this player?')) {
        socket.emit('kick_player', userId);
    }
}

function startGame() {
    socket.emit('start_game');
}

function leaveRoom() {
    if (confirm('Are you sure you want to leave the room?')) {
        socket.emit('leave_room');
        
        document.getElementById('waitingRoomScreen').classList.remove('active');
        document.getElementById('lobbyScreen').classList.add('active');
        
        currentRoom = null;
        isHost = false;
        
        // Clear chat
        document.getElementById('chatMessages').innerHTML = '';
        
        // Reset ready button
        const readyBtn = document.getElementById('readyBtn');
        readyBtn.classList.remove('active');
        readyBtn.textContent = 'Ready';
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
        socket.emit('chat_message', message);
        input.value = '';
    }
}

function addChatMessage(sender, message, avatar = '💬') {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    
    messageDiv.innerHTML = `
        <span class="sender">${avatar} ${sender}:</span>
        <span class="message">${message}</span>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatGameType(gameType) {
    const names = {
        'truth-or-dare': 'Truth or Dare',
        'never-have-i-ever': 'Never Have I Ever',
        'most-likely-to': 'Most Likely To',
        'finish-sentence': 'Finish the Sentence',
        'would-you-rather': 'Would You Rather',
        'are-you-smarter': 'Are You Smarter?',
        'joker': 'JOKER Rapid-Fire'
    };
    return names[gameType] || gameType;
}

function goToSolo() {
    window.location.href = '/games.html';
}

function showProfile() {
    alert('Profile page coming soon!');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/signin.html';
    }
}

// Chat input enter key
document.getElementById('chatInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Room code input formatting
document.getElementById('roomCode')?.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, '');
});
