const API_URL = 'http://localhost:3001/api';
const socket = io('http://localhost:3001');

// Get room code from URL
const urlParams = new URLSearchParams(window.location.search);
const roomCode = urlParams.get('code');

if (!roomCode) {
    window.location.href = '/lobby.html';
}

// Check if user is logged in
const user = JSON.parse(localStorage.getItem('user'));
if (!user) {
    window.location.href = '/auth.html';
}

// DOM Elements
const roomNameEl = document.getElementById('roomName');
const roomCodeDisplay = document.getElementById('roomCodeDisplay');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const leaveRoomBtn = document.getElementById('leaveRoomBtn');
const playersList = document.getElementById('playersList');
const playerCount = document.getElementById('playerCount');
const maxPlayersEl = document.getElementById('maxPlayers');
const readyBtn = document.getElementById('readyBtn');
const startGameBtn = document.getElementById('startGameBtn');
const waitingScreen = document.getElementById('waitingScreen');
const gameScreen = document.getElementById('gameScreen');
const settingCards = document.querySelectorAll('.setting-card');
const currentPlayerName = document.getElementById('currentPlayerName');
const currentCategory = document.getElementById('currentCategory');
const drawTruthBtn = document.getElementById('drawTruthBtn');
const drawDareBtn = document.getElementById('drawDareBtn');
const drawnCard = document.getElementById('drawnCard');
const cardTypeBadge = document.getElementById('cardTypeBadge');
const cardQuestionText = document.getElementById('cardQuestionText');
const cardIcon = document.getElementById('cardIcon');
const nextTurnBtn = document.getElementById('nextTurnBtn');
const cardDeckContainer = document.querySelector('.card-deck-container');
const upvoteBtn = document.getElementById('upvoteBtn');
const downvoteBtn = document.getElementById('downvoteBtn');

// State
let currentRoom = null;
let isReady = false;
let selectedCategory = 'normal';
let currentTurnIndex = 0;
let currentQuestionId = null;

// Socket connection
socket.on('connect', () => {
    console.log('Connected to server');
    socket.emit('join-room', roomCode);
    loadRoomData();
});

// Listen for room updates
socket.on('room-updated', (room) => {
    currentRoom = room;
    updateRoomUI();
});

socket.on('player-joined', ({ userName }) => {
    console.log(`${userName} joined the room`);
    soundManager.play('join');
});

socket.on('player-left', ({ userId }) => {
    console.log(`Player ${userId} left the room`);
});

socket.on('game-started', ({ category, currentPlayer }) => {
    selectedCategory = category;
    currentTurnIndex = 0;
    startGame();
});

socket.on('card-drawn', ({ type, question, player }) => {
    if (player.id !== user.id) {
        displayCard({ type, text: question }, player.name);
    }
});

socket.on('next-turn', ({ currentPlayer, turnIndex }) => {
    currentTurnIndex = turnIndex;
    updateCurrentPlayer();
    resetCardView();
});

// Load room data
async function loadRoomData() {
    try {
        const response = await fetch(`${API_URL}/rooms/active`);
        const data = await response.json();
        
        if (response.ok) {
            const room = data.rooms.find(r => r.code === roomCode);
            if (room) {
                currentRoom = room;
                updateRoomUI();
            } else {
                alert('Room not found');
                window.location.href = '/lobby.html';
            }
        }
    } catch (error) {
        console.error('Load room error:', error);
    }
}

// Update room UI
function updateRoomUI() {
    if (!currentRoom) return;

    roomNameEl.textContent = currentRoom.name;
    roomCodeDisplay.textContent = currentRoom.code;
    playerCount.textContent = currentRoom.players.length;
    maxPlayersEl.textContent = currentRoom.maxPlayers;

    // Update players list
    playersList.innerHTML = currentRoom.players.map(player => `
        <div class="player-item ${player.isReady ? 'ready' : ''} ${player.isHost ? 'host' : ''}">
            <div class="player-avatar">
                <img src="${player.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.id}`}" alt="${player.name}">
            </div>
            <div class="player-details">
                <div class="player-name">
                    ${player.name}
                    ${player.isHost ? '<span class="host-badge">Host</span>' : ''}
                </div>
                <div class="player-status ${player.isReady ? 'ready' : ''}">
                    ${player.isReady ? '✓ Ready' : 'Not Ready'}
                </div>
            </div>
        </div>
    `).join('');

    // Show start button if host and all ready
    const isHost = currentRoom.players.find(p => p.id === user.id)?.isHost;
    const allReady = currentRoom.players.every(p => p.isReady);
    
    if (isHost && allReady && currentRoom.players.length >= 2) {
        startGameBtn.classList.remove('hidden');
    } else {
        startGameBtn.classList.add('hidden');
    }
}

// Copy room code
copyCodeBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(roomCode);
    copyCodeBtn.textContent = '✓ Copied!';
    setTimeout(() => {
        copyCodeBtn.textContent = '📋 Copy';
    }, 2000);
});

// Leave room
leaveRoomBtn.addEventListener('click', async () => {
    try {
        await fetch(`${API_URL}/rooms/leave`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: roomCode, userId: user.id })
        });
        
        socket.emit('leave-room', roomCode);
        window.location.href = '/lobby.html';
    } catch (error) {
        console.error('Leave room error:', error);
    }
});

// Category selection
settingCards.forEach(card => {
    card.addEventListener('click', () => {
        const isHost = currentRoom?.players.find(p => p.id === user.id)?.isHost;
        if (!isHost) return;

        settingCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedCategory = card.dataset.category;
    });
});

// Set first category as selected
settingCards[0].classList.add('selected');

// Ready button
readyBtn.addEventListener('click', () => {
    isReady = !isReady;
    soundManager.play('ready');
    
    if (isReady) {
        readyBtn.textContent = 'Not Ready';
        readyBtn.classList.add('ready');
    } else {
        readyBtn.textContent = "I'm Ready!";
        readyBtn.classList.remove('ready');
    }

    socket.emit('player-ready', {
        roomCode,
        userId: user.id,
        isReady
    });
});

// Start game
startGameBtn.addEventListener('click', () => {
    soundManager.play('success');
    socket.emit('start-game', {
        roomCode,
        category: selectedCategory
    });
    startGame();
});

function startGame() {
    waitingScreen.classList.remove('active');
    gameScreen.classList.add('active');
    currentCategory.textContent = selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1);
    updateCurrentPlayer();
}

function updateCurrentPlayer() {
    if (!currentRoom) return;
    const currentPlayer = currentRoom.players[currentTurnIndex % currentRoom.players.length];
    currentPlayerName.textContent = currentPlayer.name;

    // Enable/disable buttons based on turn
    const isMyTurn = currentPlayer.id === user.id;
    drawTruthBtn.disabled = !isMyTurn;
    drawDareBtn.disabled = !isMyTurn;
    
    if (!isMyTurn) {
        drawTruthBtn.style.opacity = '0.5';
        drawDareBtn.style.opacity = '0.5';
        drawTruthBtn.style.cursor = 'not-allowed';
        drawDareBtn.style.cursor = 'not-allowed';
    } else {
        drawTruthBtn.style.opacity = '1';
        drawDareBtn.style.opacity = '1';
        drawTruthBtn.style.cursor = 'pointer';
        drawDareBtn.style.cursor = 'pointer';
    }
}

// Draw card
drawTruthBtn.addEventListener('click', () => drawCard('truths'));
drawDareBtn.addEventListener('click', () => drawCard('dares'));

async function drawCard(type) {
    soundManager.play('cardFlip');
    
    try {
        const response = await fetch(`${API_URL}/question/${selectedCategory}/${type}`);
        const data = await response.json();
        
        if (response.ok) {
            displayCard(data);
            
            // Broadcast to other players
            socket.emit('card-drawn', {
                roomCode,
                type: data.type,
                question: data.text,
                player: {
                    id: user.id,
                    name: user.displayName || user.username
                }
            });
        }
    } catch (error) {
        console.error('Draw card error:', error);
    }
}

function displayCard(data, playerName = null) {
    const displayName = playerName || (user.displayName || user.username);
    
    cardTypeBadge.textContent = data.type === 'truths' ? 'Truth' : 'Dare';
    cardTypeBadge.className = `card-type-badge ${data.type === 'truths' ? 'truth' : 'dare'}`;
    cardQuestionText.textContent = data.text;
    cardIcon.textContent = data.type === 'truths' ? '💭' : '⚡';
    currentQuestionId = data.id || data.text; // Store question ID for voting

    // Reset voting buttons
    upvoteBtn.classList.remove('voted');
    downvoteBtn.classList.remove('voted');

    cardDeckContainer.style.display = 'none';
    drawnCard.classList.remove('hidden');
}

// Voting handlers
upvoteBtn.addEventListener('click', async () => {
    if (upvoteBtn.classList.contains('voted')) return;
    
    soundManager.play('click');
    upvoteBtn.classList.add('voted');
    downvoteBtn.classList.remove('voted');
    
    try {
        await fetch(`${API_URL}/questions/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: currentQuestionId,
                vote: 'up',
                category: selectedCategory
            })
        });
    } catch (error) {
        console.error('Vote error:', error);
    }
});

downvoteBtn.addEventListener('click', async () => {
    if (downvoteBtn.classList.contains('voted')) return;
    
    soundManager.play('click');
    downvoteBtn.classList.add('voted');
    upvoteBtn.classList.remove('voted');
    
    try {
        await fetch(`${API_URL}/questions/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: currentQuestionId,
                vote: 'down',
                category: selectedCategory
            })
        });
    } catch (error) {
        console.error('Vote error:', error);
    }
});

function resetCardView() {
    cardDeckContainer.style.display = 'flex';
    drawnCard.classList.add('hidden');
}

// Next turn
nextTurnBtn.addEventListener('click', () => {
    const nextIndex = currentTurnIndex + 1;
    
    socket.emit('next-turn', {
        roomCode,
        turnIndex: nextIndex
    });
    
    currentTurnIndex = nextIndex;
    updateCurrentPlayer();
    resetCardView();
});

// Handle server events for game control
socket.on('start-game', ({ category }) => {
    selectedCategory = category;
    startGame();
});
