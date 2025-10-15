const API_URL = 'http://localhost:3001/api';
const socket = io('http://localhost:3001');

// Check if user is logged in
const user = JSON.parse(localStorage.getItem('user'));
if (!user) {
    window.location.href = '/auth.html';
}

// DOM Elements
const userDisplayName = document.getElementById('userDisplayName');
const userUsername = document.getElementById('userUsername');
const logoutBtn = document.getElementById('logoutBtn');
const createRoomBtn = document.getElementById('createRoomBtn');
const joinRoomBtn = document.getElementById('joinRoomBtn');
const quickPlayBtn = document.getElementById('quickPlayBtn');
const roomNameInput = document.getElementById('roomName');
const maxPlayersSelect = document.getElementById('maxPlayers');
const roomCodeInput = document.getElementById('roomCode');
const activeRoomsContainer = document.getElementById('activeRooms');

// Set user info
userDisplayName.textContent = user.displayName || user.username;
userUsername.textContent = `@${user.username}`;
document.getElementById('userAvatar').src = user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`;

// Socket connection
socket.on('connect', () => {
    console.log('Connected to server');
    socket.emit('user-connected', user);
});

// Listen for room updates
socket.on('rooms-updated', (rooms) => {
    displayActiveRooms(rooms);
});

// Logout
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/auth.html';
});

// Create Room
createRoomBtn.addEventListener('click', async () => {
    const roomName = roomNameInput.value.trim();
    const maxPlayers = parseInt(maxPlayersSelect.value);

    if (!roomName) {
        alert('Please enter a room name');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/rooms/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: roomName,
                hostId: user.id,
                hostName: user.displayName || user.username,
                hostAvatar: user.avatar,
                maxPlayers
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Join the room
            localStorage.setItem('currentRoom', JSON.stringify(data.room));
            window.location.href = `/room.html?code=${data.room.code}`;
        } else {
            alert(data.error || 'Failed to create room');
        }
    } catch (error) {
        console.error('Create room error:', error);
        alert('Failed to create room. Please try again.');
    }
});

// Join Room
joinRoomBtn.addEventListener('click', async () => {
    const code = roomCodeInput.value.trim().toUpperCase();

    if (!code || code.length !== 6) {
        alert('Please enter a valid 6-digit room code');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/rooms/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                code,
                userId: user.id,
                userName: user.displayName || user.username,
                userAvatar: user.avatar
            })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('currentRoom', JSON.stringify(data.room));
            window.location.href = `/room.html?code=${code}`;
        } else {
            alert(data.error || 'Failed to join room');
        }
    } catch (error) {
        console.error('Join room error:', error);
        alert('Failed to join room. Please try again.');
    }
});

// Quick Play (Solo Mode)
quickPlayBtn.addEventListener('click', () => {
    window.location.href = '/index.html';
});

// Display active rooms
function displayActiveRooms(rooms) {
    if (!rooms || rooms.length === 0) {
        activeRoomsContainer.innerHTML = '<p class="no-rooms">No active rooms. Create one to get started!</p>';
        return;
    }

    activeRoomsContainer.innerHTML = rooms.map(room => `
        <div class="room-card" onclick="joinRoomByCode('${room.code}')">
            <div class="room-card-header">
                <div>
                    <div class="room-name">${room.name}</div>
                    <div class="room-code">Code: ${room.code}</div>
                </div>
            </div>
            <div class="room-info">
                <div class="room-players">👥 ${room.players.length}/${room.maxPlayers}</div>
                <div class="room-host">Host: ${room.hostName}</div>
            </div>
        </div>
    `).join('');
}

// Join room by clicking on room card
window.joinRoomByCode = (code) => {
    roomCodeInput.value = code;
    joinRoomBtn.click();
};

// Load active rooms on page load
async function loadActiveRooms() {
    try {
        const response = await fetch(`${API_URL}/rooms/active`);
        const data = await response.json();
        
        if (response.ok) {
            displayActiveRooms(data.rooms);
        }
    } catch (error) {
        console.error('Load rooms error:', error);
    }
}

// Load rooms on page load
loadActiveRooms();

// Auto-format room code input
roomCodeInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
});

// Enter key support
roomCodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoomBtn.click();
});
