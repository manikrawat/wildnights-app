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
const drawQuestionBtn = document.getElementById('drawQuestionBtn');
const drawQuestionBtn2 = document.getElementById('drawQuestionBtn2');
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
const DEMO_STATEMENTS = {
    normal: [
        "Most likely to become famous",
        "Most likely to win the lottery",
        "Most likely to become a millionaire",
        "Most likely to forget their own birthday",
        "Most likely to sleep through an alarm"
    ],
    couple: [
        "Most likely to say 'I love you' first",
        "Most likely to plan a surprise date",
        "Most likely to forget an anniversary",
        "Most likely to cook a romantic dinner",
        "Most likely to fall asleep during a movie"
    ],
    party: [
        "Most likely to be the life of the party",
        "Most likely to leave the party early",
        "Most likely to start dancing on a table",
        "Most likely to spill their drink",
        "Most likely to make friends with everyone"
    ],
    spicy: [
        "Most likely to have a secret admirer",
        "Most likely to kiss someone at a party",
        "Most likely to send a risky text",
        "Most likely to flirt with a stranger",
        "Most likely to have a scandalous story"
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
backToGamesBtn.addEventListener('click', () => {
    window.location.href = 'games.html';
});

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

// Draw Question Button
drawQuestionBtn.addEventListener('click', () => {
    drawCard();
});

drawQuestionBtn2.addEventListener('click', () => {
    drawCard();
});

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
        console.warn('⚠️ Max retries reached, clearing shown questions');
        shownQuestions.clear();
    }
    
    try {
        const response = await fetch(`${API_URL}/mlt/${currentCategory}`);
        const data = await response.json();
        
        if (response.ok) {
            const questionText = data.text;
            
            if (shownQuestions.has(questionText)) {
                console.log('🔄 Question already shown, fetching new one...');
                loadStatement(retryCount + 1);
                return;
            }
            
            displayStatement(data);
        } else {
            useDemoData();
        }
    } catch (error) {
        console.error('❌ Error fetching statement:', error);
        console.log('📦 Using DEMO DATA instead');
        useDemoData();
    }
}

// Use Demo Data
function useDemoData() {
    const statements = DEMO_STATEMENTS[currentCategory] || DEMO_STATEMENTS.normal;
    let availableStatements = statements.filter(s => !shownQuestions.has(s));
    
    if (availableStatements.length === 0) {
        shownQuestions.clear();
        availableStatements = statements;
    }
    
    const randomStatement = availableStatements[Math.floor(Math.random() * availableStatements.length)];
    
    displayStatement({
        text: randomStatement,
        id: randomStatement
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
        await fetch(`${API_URL}/mlt/vote`, {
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
        await fetch(`${API_URL}/mlt/vote`, {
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
    
    // Auto load next question after downvote
    setTimeout(() => {
        resetCard();
    }, 800);
});

// Add Question Modal Handlers
addQuestionBtn.addEventListener('click', () => {
    addQuestionModal.classList.add('active');
});

closeModal.addEventListener('click', () => {
    addQuestionModal.classList.remove('active');
});

submitQuestion.addEventListener('click', async () => {
    const questionText = customQuestion.value.trim();
    
    if (!questionText) {
        alert('Please enter a question!');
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
                type: 'mlt',
                question: questionText
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question added successfully!');
            addQuestionModal.classList.remove('active');
            customQuestion.value = '';
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error submitting question:', error);
        alert('❌ Failed to submit question. Please try again.');
    } finally {
        submitQuestion.disabled = false;
        submitQuestion.textContent = 'Submit Question';
    }
});
