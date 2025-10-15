const API_URL = 'http://localhost:3001/api';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignupBtn = document.getElementById('showSignup');
const showLoginBtn = document.getElementById('showLogin');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const guestBtn = document.getElementById('guestBtn');
const googleLoginBtn = document.getElementById('googleLoginBtn');
const googleSignupBtn = document.getElementById('googleSignupBtn');
const instagramLoginBtn = document.getElementById('instagramLoginBtn');
const instagramSignupBtn = document.getElementById('instagramSignupBtn');

// Form inputs
const loginUsername = document.getElementById('loginUsername');
const loginPassword = document.getElementById('loginPassword');
const signupUsername = document.getElementById('signupUsername');
const signupPassword = document.getElementById('signupPassword');
const signupDisplayName = document.getElementById('signupDisplayName');

// Check if already logged in
if (localStorage.getItem('user')) {
    window.location.href = '/lobby.html';
}

// Toggle between login and signup
showSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.remove('active');
    signupForm.classList.add('active');
});

showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm.classList.remove('active');
    loginForm.classList.add('active');
});

// Login
loginBtn.addEventListener('click', async () => {
    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    if (!username || !password) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);
            window.location.href = '/lobby.html';
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
    }
});

// Signup
signupBtn.addEventListener('click', async () => {
    const username = signupUsername.value.trim();
    const password = signupPassword.value;
    const displayName = signupDisplayName.value.trim() || username;

    if (!username || !password) {
        alert('Please fill in username and password');
        return;
    }

    if (username.length < 3) {
        alert('Username must be at least 3 characters');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, displayName })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);
            window.location.href = '/lobby.html';
        } else {
            alert(data.error || 'Signup failed');
        }
    } catch (error) {
    }
});

// Guest login
guestBtn.addEventListener('click', () => {
    const guestName = `Guest${Math.floor(Math.random() * 10000)}`;
    const guestUser = {
        id: Date.now().toString(),
        username: guestName,
        displayName: guestName,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${guestName}`,
        isGuest: true
    };
    
    localStorage.setItem('user', JSON.stringify(guestUser));
    window.location.href = '/lobby.html';
});
// Social login handlers
googleLoginBtn.addEventListener('click', () => {
    window.location.href = `${API_URL}/auth/google`;
});

googleSignupBtn.addEventListener('click', () => {
    window.location.href = `${API_URL}/auth/google`;
});

instagramLoginBtn.addEventListener('click', () => {
    window.location.href = `${API_URL}/auth/instagram`;
});

instagramSignupBtn.addEventListener('click', () => {
    window.location.href = `${API_URL}/auth/instagram`;
});

// Enter key support
loginPassword.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loginBtn.click();
});

signupPassword.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') signupBtn.click();
});
