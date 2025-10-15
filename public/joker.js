// API Base URL
const API_URL = 'http://localhost:3001/api';

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const backToGames = document.getElementById('backToGames');
const cardDeck = document.getElementById('cardDeck');
const cardDeckContainer = document.getElementById('cardDeckContainer');
const drawnCard = document.getElementById('drawnCard');
const answerBtn = document.getElementById('answerBtn');
const questionText = document.getElementById('questionText');
const questionLabel = document.getElementById('questionLabel');
const questionTimerSmall = document.getElementById('questionTimerSmall');
const timerContainer = document.getElementById('timerContainer');
const scoreContainer = document.getElementById('scoreContainer');
const timerDisplay = document.getElementById('timerDisplay');
const scoreDisplay = document.getElementById('scoreDisplay');
const gameOverTitle = document.getElementById('gameOverTitle');
const finalScore = document.getElementById('finalScore');
const gameOverMessage = document.getElementById('gameOverMessage');
const playAgainBtn = document.getElementById('playAgainBtn');
const backToMenuBtn = document.getElementById('backToMenuBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const questionTimerToggle = document.getElementById('questionTimerToggle');

// Game State
let timeLeft = 60;
let questionsAnswered = 0;
let timerInterval = null;
let gameActive = false;
let questionTimeLeft = 15;
let questionTimerInterval = null;
let perQuestionTimerEnabled = false;
let shownQuestions = new Set(); // Track shown questions to prevent repeats

// All possible question types and categories (ONLY SPICY!)
const questionTypes = [
    { endpoint: 'question', categories: ['spicy'], types: ['truths', 'dares'], label: 'Truth or Dare' },
    { endpoint: 'nhie', categories: ['spicy'], label: 'Never Have I Ever' },
    { endpoint: 'mlt', categories: ['spicy'], label: 'Most Likely To' },
    { endpoint: 'finish-sentence', categories: ['spicy'], label: 'Finish the Sentence' },
    { endpoint: 'wyr', categories: ['spicy'], label: 'Would You Rather' }
];

// Event Listeners
backToGames.addEventListener('click', () => {
    window.location.href = '/games.html';
});

startBtn.addEventListener('click', startGame);
cardDeck.addEventListener('click', drawFirstCard);
answerBtn.addEventListener('click', nextQuestion);
playAgainBtn.addEventListener('click', resetAndStart);
backToMenuBtn.addEventListener('click', () => {
    gameOverScreen.style.display = 'none';
    showScreen('home');
    resetGame();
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

// Question Timer Toggle
questionTimerToggle.addEventListener('change', () => {
    perQuestionTimerEnabled = questionTimerToggle.checked;
    if (typeof soundManager !== 'undefined') {
        soundManager.play('click');
    }
    updateQuestionTimerDisplay();
});

// Show Screen
function showScreen(screen) {
    homeScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    
    if (screen === 'home') {
        homeScreen.classList.add('active');
        timerContainer.style.display = 'none';
        scoreContainer.style.display = 'none';
    } else if (screen === 'game') {
        gameScreen.classList.add('active');
        timerContainer.style.display = 'block';
        scoreContainer.style.display = 'block';
    }
}

// Start Game
function startGame() {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('success');
    }
    
    resetGame();
    gameActive = true;
    showScreen('game');
    
    // Show deck, hide drawn card
    drawnCard.classList.add('hidden');
    cardDeckContainer.style.display = 'flex';
    
    startTimer();
}

// Draw First Card
function drawFirstCard() {
    if (!gameActive) return;
    
    if (typeof soundManager !== 'undefined') {
        soundManager.play('cardFlip');
    }

    // Animate deck disappearing
    cardDeck.style.transform = 'scale(0.8) rotateY(90deg)';
    
    setTimeout(async () => {
        cardDeckContainer.style.display = 'none';
        drawnCard.classList.remove('hidden');
        drawnCard.style.transform = 'scale(0.8) rotateY(-90deg)';
        
        // Load first question
        await loadRandomQuestion();
        
        setTimeout(() => {
            drawnCard.style.transform = 'scale(1) rotateY(0deg)';
        }, 50);
    }, 300);
}

// Reset and Start
function resetAndStart() {
    gameOverScreen.style.display = 'none';
    startGame();
}

// Reset Game
function resetGame() {
    timeLeft = 60;
    questionsAnswered = 0;
    gameActive = false;
    questionTimeLeft = 15;
    clearInterval(timerInterval);
    clearInterval(questionTimerInterval);
    timerContainer.classList.remove('timer-urgent');
    shownQuestions.clear(); // Clear shown questions for fresh start
    
    // Reset card deck
    drawnCard.classList.add('hidden');
    cardDeckContainer.style.display = 'flex';
    cardDeck.style.transform = 'scale(1) rotateY(0deg)';
    
    updateTimerDisplay();
    updateScoreDisplay();
    updateQuestionTimerDisplay();
}

// Start Timer
function startTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        // Warning at 20 seconds
        if (timeLeft === 20) {
            timerContainer.classList.add('timer-urgent');
            if (typeof soundManager !== 'undefined') {
                soundManager.play('click');
            }
        }
        
        // Time's up!
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// Update Timer Display
function updateTimerDisplay() {
    timerDisplay.textContent = timeLeft;
}

// Update Score Display
function updateScoreDisplay() {
    scoreDisplay.textContent = `${questionsAnswered}/9`;
}

// Update Question Timer Display
function updateQuestionTimerDisplay() {
    if (perQuestionTimerEnabled) {
        // Update small timer in card
        if (questionTimerSmall) {
            questionTimerSmall.textContent = `${questionTimeLeft}s`;
            questionTimerSmall.style.display = 'block';
        }
        
        // Update large timer (if exists)
        const questionTimerEl = document.getElementById('questionTimer');
        if (questionTimerEl) {
            questionTimerEl.textContent = questionTimeLeft;
            questionTimerEl.style.display = 'block';
            
            // Add urgency at 5 seconds
            if (questionTimeLeft <= 5) {
                questionTimerEl.classList.add('urgent');
                if (questionTimerSmall) {
                    questionTimerSmall.style.color = '#ff4444';
                }
            } else {
                questionTimerEl.classList.remove('urgent');
                if (questionTimerSmall) {
                    questionTimerSmall.style.color = '';
                }
            }
        }
    } else {
        // Hide timers when disabled
        if (questionTimerSmall) {
            questionTimerSmall.style.display = 'none';
        }
        const questionTimerEl = document.getElementById('questionTimer');
        if (questionTimerEl) {
            questionTimerEl.style.display = 'none';
        }
    }
}

// Start Per-Question Timer
function startQuestionTimer() {
    if (!perQuestionTimerEnabled) return;
    
    questionTimeLeft = 15;
    clearInterval(questionTimerInterval);
    updateQuestionTimerDisplay();
    
    questionTimerInterval = setInterval(() => {
        questionTimeLeft--;
        updateQuestionTimerDisplay();
        
        // Beep at 5 seconds
        if (questionTimeLeft === 5 && typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        
        // Auto-skip at 0
        if (questionTimeLeft <= 0) {
            clearInterval(questionTimerInterval);
            nextQuestion(); // Auto advance
        }
    }, 1000);
}

// Stop Question Timer
function stopQuestionTimer() {
    clearInterval(questionTimerInterval);
}

// Load Random Question
async function loadRandomQuestion(retryCount = 0) {
    if (!gameActive) return;
    
    // Safety: If we've tried 50 times, just accept a repeat (extremely rare)
    const MAX_RETRIES = 50;
    if (retryCount > MAX_RETRIES) {
        console.warn('⚠️ Max retries reached, accepting potential repeat');
        shownQuestions.clear(); // Clear to allow questions again
    }
    
    try {
        // Pick random question type
        const questionType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
        const category = questionType.categories[Math.floor(Math.random() * questionType.categories.length)];
        
        let url = '';
        let label = '';
        
        // Build URL based on question type
        if (questionType.endpoint === 'question') {
            const type = questionType.types[Math.floor(Math.random() * questionType.types.length)];
            url = `${API_URL}/question/${category}/${type}`;
            label = `${questionType.label} - ${category.toUpperCase()}`;
        } else if (questionType.endpoint === 'wyr') {
            url = `${API_URL}/would-you-rather/${category}`;
            label = `${questionType.label} - ${category.toUpperCase()}`;
        } else {
            url = `${API_URL}/${questionType.endpoint}/${category}`;
            label = `${questionType.label} - ${category.toUpperCase()}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (response.ok) {
            const questionText = data.text || data.question;
            
            // Check if we've already shown this question
            if (shownQuestions.has(questionText)) {
                console.log('🔄 Question already shown, fetching new one...');
                loadRandomQuestion(retryCount + 1); // Try again with incremented retry count
                return;
            }
            
            // New unique question - display it!
            displayQuestion(questionText, label);
        } else {
            console.error('Error fetching question:', data);
            loadRandomQuestion(retryCount + 1); // Try again
        }
    } catch (error) {
        console.error('Error:', error);
        loadRandomQuestion(retryCount + 1); // Try again
    }
}

// Display Question
function displayQuestion(question, label) {
    // Add to shown questions to prevent repeats
    shownQuestions.add(question);
    console.log(`✅ Question added to tracking. Total shown: ${shownQuestions.size}`);
    
    // Start per-question timer
    startQuestionTimer();
    
    // Update question text and label
    questionText.textContent = question;
    if (questionLabel) {
        questionLabel.textContent = label;
    }
    
    // Animate in (subtle pulse)
    drawnCard.style.opacity = '0.8';
    setTimeout(() => {
        drawnCard.style.opacity = '1';
    }, 100);
}

// Next Question
function nextQuestion() {
    if (!gameActive) return;
    
    // Stop current question timer
    stopQuestionTimer();
    
    if (typeof soundManager !== 'undefined') {
        soundManager.play('success');
    }
    
    questionsAnswered++;
    updateScoreDisplay();
    
    // Check if won
    if (questionsAnswered >= 9) {
        endGame();
        return;
    }
    
    // Just load next question (card stays visible)
    loadRandomQuestion();
}

// End Game
function endGame() {
    gameActive = false;
    clearInterval(timerInterval);
    
    // Determine result
    const won = questionsAnswered >= 9;
    
    if (won) {
        gameOverTitle.textContent = '🎉 YOU WIN!';
        gameOverMessage.textContent = 'You answered 9 questions in time! No drinks for you!';
        if (typeof soundManager !== 'undefined') {
            soundManager.play('success');
        }
    } else {
        gameOverTitle.textContent = '🍺 DRINK UP!';
        gameOverMessage.textContent = `You only answered ${questionsAnswered} questions. Time for a penalty drink!`;
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
    }
    
    finalScore.textContent = `${questionsAnswered}/9`;
    
    // Show game over screen
    setTimeout(() => {
        gameOverScreen.style.display = 'flex';
    }, 500);
}
