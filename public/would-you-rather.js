// API Base URL
const API_URL = 'http://localhost:3001/api';

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const categoryCards = document.querySelectorAll('.category-card');
const backBtn = document.getElementById('backBtn');
const backToGames = document.getElementById('backToGames');
const categoryTitle = document.getElementById('categoryTitle');
const cardDeck = document.getElementById('cardDeck');
const cardDeckContainer = document.getElementById('cardDeckContainer');
const drawnCard = document.getElementById('drawnCard');
const questionText = document.getElementById('questionText');
const cardCategory = document.getElementById('cardCategory');
const timerDisplay = document.getElementById('timerDisplay');
const resetCardBtn = document.getElementById('resetCardBtn');
const nextCardBtn = document.getElementById('nextCardBtn');
const upvoteBtn = document.getElementById('upvoteBtn');
const downvoteBtn = document.getElementById('downvoteBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const timerToggle = document.getElementById('timerToggle');
const submitQuestionBtn = document.getElementById('submitQuestionBtn');
const submitModal = document.getElementById('submitModal');
const closeSubmit = document.getElementById('closeSubmit');
const customQuestion = document.getElementById('customQuestion');
const charCount = document.getElementById('charCount');
const submitBtn = document.getElementById('submitBtn');

// State
let currentCategory = '';
let currentQuestionId = null;
let gameTimer = null;
let timerEnabled = true;

// DEMO DATA (for testing without database)
const DEMO_QUESTIONS = {
    normal: [
        "Would you rather always be 10 minutes late or always be 20 minutes early?",
        "Would you rather have the ability to fly or be invisible?",
        "Would you rather live without music or without movies?",
        "Would you rather have a rewind button or a pause button for your life?",
        "Would you rather be able to talk to animals or speak all foreign languages?"
    ],
    couple: [
        "Would you rather go on a romantic beach vacation or a cozy mountain retreat?",
        "Would you rather have a fancy dinner date or a casual picnic?",
        "Would you rather receive flowers or chocolates?",
        "Would you rather have a movie night at home or go dancing?",
        "Would you rather cook together or order takeout?"
    ],
    party: [
        "Would you rather have a karaoke party or a dance party?",
        "Would you rather play drinking games or party games?",
        "Would you rather party indoors or outdoors?",
        "Would you rather have a small intimate gathering or a huge party?",
        "Would you rather DJ or be the bartender at a party?"
    ],
    spicy: [
        "Would you rather kiss in the rain or under the stars?",
        "Would you rather have one wild night or multiple romantic evenings?",
        "Would you rather receive a passionate love letter or a steamy text?",
        "Would you rather be teased or surprised?",
        "Would you rather slow dance or dirty dance?"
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
backToGames.addEventListener('click', () => {
    window.location.href = 'games.html';
});

// Back Button
backBtn.addEventListener('click', () => {
    showScreen('home');
});

// Start Game
function startGame(category) {
    currentCategory = category;
    categoryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    cardCategory.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    showScreen('game');
    
    // Reset to deck view
    drawnCard.classList.add('hidden');
    cardDeckContainer.style.display = 'flex';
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

// Draw Card
cardDeck.addEventListener('click', drawCard);

async function drawCard() {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('cardFlip');
    }

    // Animate deck disappearing
    cardDeck.style.transform = 'scale(0.8) rotateY(90deg)';
    
    setTimeout(async () => {
        cardDeckContainer.style.display = 'none';
        drawnCard.classList.remove('hidden');
        drawnCard.style.transform = 'scale(0.8) rotateY(-90deg)';
        
        // Load question from API
        await loadQuestion();
        
        setTimeout(() => {
            drawnCard.style.transform = 'scale(1) rotateY(0deg)';
            
            // Start timer if enabled
            if (timerEnabled && timerToggle.checked) {
                startTimer();
            }
        }, 50);
    }, 300);
}

// Load Question
async function loadQuestion() {
    try {
        const response = await fetch(`${API_URL}/would-you-rather/${currentCategory}`);
        const data = await response.json();
        
        if (response.ok) {
            questionText.textContent = data.text;
            currentQuestionId = data.id;
            
            // Reset voting buttons
            upvoteBtn.classList.remove('voted');
            downvoteBtn.classList.remove('voted');
        } else {
            useDemoData();
        }
    } catch (error) {
        console.error('Error fetching question:', error);
        console.log('📦 Using DEMO DATA instead');
        useDemoData();
    }
}

// Use Demo Data
function useDemoData() {
    const questions = DEMO_QUESTIONS[currentCategory] || DEMO_QUESTIONS.normal;
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    
    questionText.textContent = randomQuestion;
    currentQuestionId = randomQuestion;
    
    // Reset voting buttons
    upvoteBtn.classList.remove('voted');
    downvoteBtn.classList.remove('voted');
}

// Start Timer
function startTimer() {
    try {
        if (typeof Timer === 'undefined') {
            console.warn('Timer class not found');
            return;
        }
        
        gameTimer = new Timer(timerDisplay, 30, () => {
            // Time's up! Show shot penalty
            if (gameTimer) {
                gameTimer.destroy();
                gameTimer = null;
            }
            
            if (typeof ShotPenalty !== 'undefined') {
                ShotPenalty.show('Time\'s up! You took too long to answer!', () => {
                    // After shot, show deck again
                    resetCard();
                });
            } else {
                resetCard();
            }
        });
    } catch (error) {
        console.error('Error starting timer:', error);
    }
}

function resetCard() {
    drawnCard.classList.add('hidden');
    cardDeckContainer.style.display = 'flex';
    cardDeck.style.transform = 'scale(1) rotateY(0deg)';
    
    // Stop timer if running
    if (gameTimer) {
        gameTimer.destroy();
        gameTimer = null;
    }
}

// Reset and Next buttons
resetCardBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    resetCard();
});

nextCardBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    
    // Stop current timer
    if (gameTimer) {
        gameTimer.destroy();
        gameTimer = null;
    }
    
    // Draw new card
    drawCard();
});

// Voting handlers
upvoteBtn.addEventListener('click', async () => {
    if (upvoteBtn.classList.contains('voted')) return;
    
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    upvoteBtn.classList.add('voted');
    downvoteBtn.classList.remove('voted');
    
    try {
        await fetch(`${API_URL}/would-you-rather/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: currentQuestionId,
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
        await fetch(`${API_URL}/would-you-rather/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: currentQuestionId,
                vote: 'down',
                category: currentCategory
            })
        });
        
        // Auto-load next question on skip
        setTimeout(() => {
            nextCardBtn.click();
        }, 500);
    } catch (error) {
        console.error('Vote error:', error);
    }
});

// Settings Modal
settingsBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    settingsModal.classList.remove('hidden');
});

closeSettings.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    settingsModal.classList.add('hidden');
});

settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.add('hidden');
    }
});

// Timer Toggle
timerToggle.addEventListener('change', () => {
    timerEnabled = timerToggle.checked;
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
});

// Submit Question Modal
submitQuestionBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    settingsModal.classList.add('hidden');
    submitModal.classList.remove('hidden');
});

closeSubmit.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    submitModal.classList.add('hidden');
    customQuestion.value = '';
    charCount.textContent = '0';
});

submitModal.addEventListener('click', (e) => {
    if (e.target === submitModal) {
        submitModal.classList.add('hidden');
    }
});

// Character Counter
customQuestion.addEventListener('input', () => {
    charCount.textContent = customQuestion.value.length;
});

// Submit Custom Question
submitBtn.addEventListener('click', async () => {
    const question = customQuestion.value.trim();
    
    if (!question) {
        alert('❌ Please enter a question!');
        return;
    }
    
    if (question.length < 10) {
        alert('❌ Question must be at least 10 characters!');
        return;
    }
    
    try {
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        
        const response = await fetch(`${API_URL}/would-you-rather/custom`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: question,
                category: currentCategory
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question submitted successfully!');
            submitModal.classList.add('hidden');
            customQuestion.value = '';
            charCount.textContent = '0';
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error submitting question:', error);
        alert('❌ Failed to submit question!');
    }
});
