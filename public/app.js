// API URL is now defined in config.js
// It will auto-detect localhost vs production

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const categoryCards = document.querySelectorAll('.category-card');
const backBtn = document.getElementById('backBtn');
const backToGamesBtn = document.getElementById('backToGamesBtn');
const categoryTitle = document.getElementById('categoryTitle');
const drawTruthBtn = document.getElementById('drawTruthBtn');
const drawDareBtn = document.getElementById('drawDareBtn');
const drawTruthBtn2 = document.getElementById('drawTruthBtn2');
const drawDareBtn2 = document.getElementById('drawDareBtn2');
const cardDeckContainer = document.querySelector('.card-deck-container');
const drawnCard = document.getElementById('drawnCard');
const cardTypeBadge = document.getElementById('cardTypeBadge');
const cardQuestionText = document.getElementById('cardQuestionText');
const cardIcon = document.getElementById('cardIcon');
const addQuestionBtn = document.getElementById('addQuestionBtn');
const addQuestionModal = document.getElementById('addQuestionModal');
const closeModal = document.getElementById('closeModal');
const submitQuestion = document.getElementById('submitQuestion');
const customQuestion = document.getElementById('customQuestion');
const upvoteBtn = document.getElementById('upvoteBtn');
const downvoteBtn = document.getElementById('downvoteBtn');

// State
let currentCategory = '';
let currentQuestionId = null;
let gameTimer = null;
let shownQuestions = new Set(); // Track shown questions to prevent repeats

// Category Selection
categoryCards.forEach(card => {
    card.addEventListener('click', () => {
        const category = card.dataset.category;
        startGame(category);
    });
});

// Start Game
function startGame(category) {
    console.log('🎮 startGame called with category:', category);
    currentCategory = category;
    categoryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    console.log('🎯 Current category set to:', currentCategory);
    showScreen('game');
    resetGame();
    console.log('✅ Game started');
}

backBtn.addEventListener('click', () => {
    showScreen('home');
    resetGame();
});

// Back to Games button
if (backToGamesBtn) {
    backToGamesBtn.addEventListener('click', () => {
        window.location.href = '/games.html';
    });
}

drawTruthBtn.addEventListener('click', () => {
    console.log('🎲 Draw Truth button clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard('truths');
});

drawDareBtn.addEventListener('click', () => {
    console.log('🎲 Draw Dare button clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard('dares');
});

// Second set of buttons (on the drawn card)
drawTruthBtn2.addEventListener('click', () => {
    console.log('🎲 Draw Truth button 2 clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard('truths');
});

drawDareBtn2.addEventListener('click', () => {
    console.log('🎲 Draw Dare button 2 clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard('dares');
});

addQuestionBtn.addEventListener('click', () => {
    addQuestionModal.classList.add('active');
});

closeModal.addEventListener('click', () => {
    addQuestionModal.classList.remove('active');
    customQuestion.value = '';
});

// Close modal when clicking outside
addQuestionModal.addEventListener('click', (e) => {
    if (e.target === addQuestionModal) {
        addQuestionModal.classList.remove('active');
        customQuestion.value = '';
    }
});

submitQuestion.addEventListener('click', async () => {
    const questionText = customQuestion.value.trim();
    const questionType = document.querySelector('input[name="questionType"]:checked').value;
    
    if (!questionText) {
        alert('Please enter a question!');
        return;
    }
    
    try {
        submitQuestion.disabled = true;
        submitQuestion.textContent = 'Submitting...';
        
        const response = await fetch(`${API_URL}/custom-question`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                category: currentCategory,
                type: questionType,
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

// Functions
function showScreen(screenName) {
    console.log('🖥️ showScreen called with:', screenName);
    const targetScreen = document.getElementById(screenName + 'Screen');
    console.log('🎯 Target screen element:', targetScreen);
    
    if (!targetScreen) {
        console.error('❌ Target screen not found!');
        return;
    }

    console.log('🔍 PageTransitionManager available:', typeof PageTransitionManager !== 'undefined');
    
    // ALWAYS use fallback - skip PageTransitionManager for now to debug
    console.log('📺 Using direct screen transition (fallback mode)');
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
        console.log('  - Removed active from:', screen.id);
    });
    targetScreen.classList.add('active');
    console.log('✅ Added active to:', targetScreen.id);
    console.log('🔍 Game screen classes:', document.getElementById('gameScreen').className);
    console.log('🔍 Game screen display:', window.getComputedStyle(document.getElementById('gameScreen')).display);
}

function resetGame() {
    cardDeckContainer.style.display = 'flex';
    drawnCard.classList.add('hidden');
    
    // Stop and destroy timer
    if (gameTimer) {
        gameTimer.destroy();
        gameTimer = null;
    }
    
    // Clear shown questions for fresh start
    shownQuestions.clear();
}

async function drawCard(type, retryCount = 0) {
    console.log('🎯 drawCard called with type:', type, 'category:', currentCategory);
    
    // Play card flip sound (only on first attempt)
    if (retryCount === 0 && typeof soundManager !== 'undefined') {
        soundManager.play('cardFlip');
    }
    
    // Safety: If we've tried 50 times, clear tracking and allow repeats
    const MAX_RETRIES = 50;
    if (retryCount > MAX_RETRIES) {
        console.warn('⚠️ Max retries reached, clearing shown questions');
        shownQuestions.clear();
    }
    
    try {
        const url = `${API_URL}/question/${currentCategory}/${type}`;
        console.log('📡 Fetching from:', url);
        const response = await fetch(url);
        const data = await response.json();
        console.log('📦 Received data:', data);
        
        if (response.ok) {
            const questionText = data.text || data.question;
            
            // Check if we've already shown this question
            if (shownQuestions.has(questionText)) {
                console.log('🔄 Question already shown, fetching new one...');
                drawCard(type, retryCount + 1); // Try again
                return;
            }
            
            console.log('✅ Response OK, calling displayCard');
            displayCard(data);
        } else {
            console.error('❌ Bad response:', response.status, data);
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('❌ Error fetching question:', error);
        alert('❌ Failed to fetch question. Make sure the server is running!');
    }
}

function displayCard(data) {
    console.log('🎴 displayCard called with data:', data);
    
    const isTruth = data.type === 'truths';
    const typeText = isTruth ? 'Truth' : 'Dare';
    const icon = isTruth ? '🤔' : '⚡';
    const questionText = data.text || data.question;
    
    // Add to shown questions to prevent repeats
    shownQuestions.add(questionText);
    console.log(`✅ Question added to tracking. Total shown: ${shownQuestions.size}`);
    
    console.log('📝 Card details:', { isTruth, typeText, icon, questionText });
    console.log('🔍 DOM Elements:', { 
        cardTypeBadge: !!cardTypeBadge, 
        cardQuestionText: !!cardQuestionText, 
        cardIcon: !!cardIcon,
        cardDeckContainer: !!cardDeckContainer,
        drawnCard: !!drawnCard
    });
    
    // Update card content
    cardTypeBadge.textContent = typeText;
    cardTypeBadge.className = 'card-type-badge ' + (isTruth ? 'truth' : 'dare');
    cardQuestionText.textContent = questionText;
    cardIcon.textContent = icon;
    currentQuestionId = data.id || questionText;
    
    console.log('✏️ Card content updated');
    
    // Reset voting buttons
    if (upvoteBtn && downvoteBtn) {
        upvoteBtn.classList.remove('voted');
        downvoteBtn.classList.remove('voted');
    }
    
    // Hide deck and show drawn card with animation
    cardDeckContainer.style.display = 'none';
    drawnCard.classList.remove('hidden');
    console.log('👁️ Card visibility updated - deck hidden, drawn card shown');
    
    // Reset animation
    const cardInner = document.querySelector('.card-inner');
    if (cardInner) {
        cardInner.style.animation = 'none';
        setTimeout(() => {
            cardInner.style.animation = 'flipCard 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
        }, 10);
    } else {
        console.error('❌ .card-inner not found!');
    }
    
    // Start 30-second timer
    startQuestionTimer();
    console.log('✅ displayCard complete');
}

function startQuestionTimer() {
    // Check if GameTimer is available
    if (typeof GameTimer === 'undefined') {
        console.warn('GameTimer not available');
        return;
    }
    
    // Stop existing timer if any
    if (gameTimer) {
        gameTimer.destroy();
    }
    
    try {
        // Create and start new timer
        gameTimer = new GameTimer(30);
        gameTimer.start(() => {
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
    
    // Stop timer if running
    if (gameTimer) {
        gameTimer.destroy();
        gameTimer = null;
    }
}

// Voting handlers
if (upvoteBtn) {
    upvoteBtn.addEventListener('click', async () => {
        if (upvoteBtn.classList.contains('voted')) return;
        
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        upvoteBtn.classList.add('voted');
        downvoteBtn.classList.remove('voted');
        
        try {
            await fetch(`${API_URL}/questions/vote`, {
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
}

if (downvoteBtn) {
    downvoteBtn.addEventListener('click', async () => {
        if (downvoteBtn.classList.contains('voted')) return;
        
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        downvoteBtn.classList.add('voted');
        upvoteBtn.classList.remove('voted');
        
        try {
            await fetch(`${API_URL}/questions/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    questionId: currentQuestionId,
                    vote: 'down',
                    category: currentCategory
                })
            });
        } catch (error) {
            console.error('Vote error:', error);
        }
    });
}

// Add some fun animations
document.addEventListener('DOMContentLoaded', () => {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.choice-btn, .category-card');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Add ripple animation CSS
const style = document.createElement('style');
style.textContent = `
    .category-card, .choice-btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
