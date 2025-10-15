// API Base URL
const API_URL = 'http://localhost:3001/api';

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const categoryCards = document.querySelectorAll('.category-card');
const backBtn = document.getElementById('backBtn');
const backToGamesBtn = document.getElementById('backToGamesBtn');
const categoryTitle = document.getElementById('categoryTitle');
const cardDeckContainer = document.querySelector('.card-deck-container');
const drawnCard = document.getElementById('drawnCard');
const cardQuestionText = document.getElementById('cardQuestionText');
const topCard = document.getElementById('topCard');
const drawPromptBtn = document.getElementById('drawPromptBtn');
const drawPromptBtn2 = document.getElementById('drawPromptBtn2');
const upvoteBtn = document.getElementById('upvoteBtn');
const downvoteBtn = document.getElementById('downvoteBtn');
const addQuestionBtn = document.getElementById('addQuestionBtn');
const addQuestionModal = document.getElementById('addQuestionModal');
const closeModal = document.getElementById('closeModal');
const submitQuestion = document.getElementById('submitQuestion');
const customQuestion = document.getElementById('customQuestion');

// State
let currentCategory = '';
let currentStatementId = null;
let shownQuestions = new Set();

// DEMO DATA (for testing without database)
const DEMO_PROMPTS = {
    normal: [
        "The best part of my day is...",
        "If I could travel anywhere, I would go to...",
        "My hidden talent is...",
        "The last time I laughed really hard was...",
        "My perfect weekend would include..."
    ],
    couple: [
        "The thing I love most about you is...",
        "Our best memory together is...",
        "I feel most connected to you when...",
        "The first thing I noticed about you was...",
        "I want to grow old with you because..."
    ],
    party: [
        "The wildest party I've been to...",
        "If I had to sing karaoke right now, I'd sing...",
        "The last time I danced was...",
        "The most embarrassing thing I've done at a party is...",
        "If I could party with any celebrity it would be..."
    ],
    spicy: [
        "The hottest thing someone could do is...",
        "My biggest turn on is...",
        "If I could spend one night with anyone...",
        "The most romantic date would be...",
        "I find it really attractive when..."
    ]
};

// Category Selection
categoryCards.forEach(card => {
    card.addEventListener('click', () => {
        const category = card.dataset.category;
        startGame(category);
    });
});

// Back to Games
if (backToGamesBtn) {
    backToGamesBtn.addEventListener('click', () => {
        window.location.href = 'games.html';
    });
}

// Back Button
backBtn.addEventListener('click', () => {
    shownQuestions.clear();
    resetCard();
    showScreen('home');
});

// Start Game
function startGame(category) {
    currentCategory = category;
    categoryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    shownQuestions.clear();
    showScreen('game');
}

// Show Screen
function showScreen(screen) {
    homeScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    
    if (screen === 'home') {
        homeScreen.classList.add('active');
    } else if (screen === 'game') {
        gameScreen.classList.add('active');
    }
}

// Draw Prompt Buttons
if (drawPromptBtn) {
    drawPromptBtn.addEventListener('click', () => {
        drawCard();
    });
}

if (drawPromptBtn2) {
    drawPromptBtn2.addEventListener('click', () => {
        drawCard();
    });
}

// Draw Card Function
function drawCard() {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('cardFlip');
    }
    
    topCard.style.animation = 'cardFlip 0.6s ease-out';
    
    setTimeout(() => {
        cardDeckContainer.style.display = 'none';
        drawnCard.classList.remove('hidden');
        loadStatement();
    }, 300);
}

// Reset Card
function resetCard() {
    drawnCard.classList.add('hidden');
    cardDeckContainer.style.display = 'flex';
    topCard.style.animation = '';
    
    upvoteBtn.classList.remove('voted');
    downvoteBtn.classList.remove('voted');
}

// Load Statement
async function loadStatement(retryCount = 0) {
    const MAX_RETRIES = 50;
    if (retryCount > MAX_RETRIES) {
        shownQuestions.clear();
    }
    
    try {
        const response = await fetch(`${API_URL}/finish-sentence/${currentCategory}`);
        const data = await response.json();
        
        if (response.ok) {
            const promptText = data.text;
            
            if (shownQuestions.has(promptText)) {
                loadStatement(retryCount + 1);
                return;
            }
            
            displayStatement(data);
        } else {
            useDemoData();
        }
    } catch (error) {
        console.error('Error fetching statement:', error);
        console.log('📦 Using DEMO DATA instead');
        useDemoData();
    }
}

// Use Demo Data
function useDemoData() {
    const prompts = DEMO_PROMPTS[currentCategory] || DEMO_PROMPTS.normal;
    let availablePrompts = prompts.filter(p => !shownQuestions.has(p));
    
    if (availablePrompts.length === 0) {
        shownQuestions.clear();
        availablePrompts = prompts;
    }
    
    const randomPrompt = availablePrompts[Math.floor(Math.random() * availablePrompts.length)];
    
    displayStatement({
        text: randomPrompt,
        id: randomPrompt
    });
}

// Display Statement
function displayStatement(data) {
    shownQuestions.add(data.text);
    
    cardQuestionText.textContent = data.text;
    currentStatementId = data.id;
    
    upvoteBtn.classList.remove('voted');
    downvoteBtn.classList.remove('voted');
}

// Voting handlers
upvoteBtn.addEventListener('click', async () => {
    if (upvoteBtn.classList.contains('voted')) return;
    
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    upvoteBtn.classList.add('voted');
    downvoteBtn.classList.remove('voted');
    
    try {
        await fetch(`${API_URL}/finish-sentence/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                statementId: currentStatementId,
                vote: 'up',
                category: currentCategory
            })
        });
    } catch (error) {
        console.error('Vote error:', error);
    }
});

downvoteBtn.addEventListener('click', async () => {
    if (downvoteBtn.classList.contains('voted')) return;
    
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    downvoteBtn.classList.add('voted');
    upvoteBtn.classList.remove('voted');
    
    try {
        await fetch(`${API_URL}/finish-sentence/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                statementId: currentStatementId,
                vote: 'down',
                category: currentCategory
            })
        });
    } catch (error) {
        console.error('Vote error:', error);
    }
    
    // Auto load next prompt after downvote
    setTimeout(() => {
        resetCard();
    }, 800);
});

// Add Question Modal Handlers
if (addQuestionBtn) {
    addQuestionBtn.addEventListener('click', () => {
        addQuestionModal.classList.add('active');
    });
}

if (closeModal) {
    closeModal.addEventListener('click', () => {
        addQuestionModal.classList.remove('active');
    });
}

if (submitQuestion) {
    submitQuestion.addEventListener('click', async () => {
        const questionText = customQuestion.value.trim();
        
        if (!questionText) {
            alert('Please enter a prompt!');
            return;
        }
        
        submitQuestion.disabled = true;
        submitQuestion.textContent = 'Submitting...';
        
        try {
            const response = await fetch(`${API_URL}/custom-question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    category: currentCategory,
                    type: 'finish-sentence',
                    question: questionText
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('✅ Prompt added successfully!');
                addQuestionModal.classList.remove('active');
                customQuestion.value = '';
            } else {
                alert('❌ Error: ' + data.error);
            }
        } catch (error) {
            console.error('Error submitting prompt:', error);
            alert('❌ Failed to submit prompt. Please try again.');
        } finally {
            submitQuestion.disabled = false;
            submitQuestion.textContent = 'Submit Prompt';
        }
    });
}
