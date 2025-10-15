// API URL is now defined in config.js
// It will auto-detect localhost vs production

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const gameScreen = document.getElementById('gameScreen');
const categoryCards = document.querySelectorAll('.category-card');
const backBtn = document.getElementById('backBtn');
const backToGamesBtn = document.getElementById('backToGamesBtn');
const categoryTitle = document.getElementById('categoryTitle');
const drawStatementBtn = document.getElementById('drawStatementBtn');
const drawStatementBtn2 = document.getElementById('drawStatementBtn2');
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

// DEMO DATA (for testing without database)
const DEMO_STATEMENTS = {
    normal: [
        "Never have I ever pretended to be sick to get out of something",
        "Never have I ever stalked someone on social media",
        "Never have I ever lied about my age",
        "Never have I ever read someone else's diary",
        "Never have I ever fallen asleep during a movie date",
        "Never have I ever googled myself",
        "Never have I ever gone a week without showering",
        "Never have I ever told a lie to get out of a bad date",
        "Never have I ever cried during a kids movie",
        "Never have I ever pretended to know a song I've never heard"
    ],
    couple: [
        "Never have I ever texted an ex while in a relationship",
        "Never have I ever lied about where I was going",
        "Never have I ever checked my partner's phone",
        "Never have I ever had a crush on my partner's friend",
        "Never have I ever faked being happy in a relationship",
        "Never have I ever kissed someone else while in a relationship",
        "Never have I ever planned a fake excuse to end a date early",
        "Never have I ever flirted with someone to make my partner jealous",
        "Never have I ever kept a secret relationship",
        "Never have I ever gone on a date just for free food"
    ],
    party: [
        "Never have I ever done karaoke sober",
        "Never have I ever started a food fight",
        "Never have I ever crashed a party I wasn't invited to",
        "Never have I ever been kicked out of a bar",
        "Never have I ever sung in the shower while others were home",
        "Never have I ever woken up not knowing where I was",
        "Never have I ever pretended to be drunk to get attention",
        "Never have I ever left a party through a window",
        "Never have I ever stolen something from a party",
        "Never have I ever made out with someone whose name I didn't know"
    ],
    spicy: [
        "Never have I ever kissed someone on the first date",
        "Never have I ever had a one night stand",
        "Never have I ever sent a flirty text to the wrong person",
        "Never have I ever dated two people at the same time",
        "Never have I ever kissed more than one person in 24 hours",
        "Never have I ever hooked up with someone I just met",
        "Never have I ever sent a nude photo",
        "Never have I ever had a friends with benefits situation",
        "Never have I ever lied about my relationship status",
        "Never have I ever made out in public"
    ]
};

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
        window.location.href = 'games.html';
    });
}

drawStatementBtn.addEventListener('click', () => {
    console.log('🎲 Draw Statement button clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard();
});

// Second button (on the drawn card)
drawStatementBtn2.addEventListener('click', () => {
    console.log('🎲 Draw Statement button 2 clicked!');
    if (typeof soundManager !== 'undefined') {
        soundManager.play('questionSelect');
    }
    drawCard();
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

submitQuestion.addEventListener('click', () => {
    const questionText = customQuestion.value.trim();
    
    if (!questionText) {
        alert('Please enter a statement!');
        return;
    }
    
    // Add to demo data locally
    if (!DEMO_STATEMENTS[currentCategory]) {
        DEMO_STATEMENTS[currentCategory] = [];
    }
    DEMO_STATEMENTS[currentCategory].push(questionText);
    
    alert('✅ Statement added successfully! (Demo mode - will be available in this session)');
    addQuestionModal.classList.remove('active');
    customQuestion.value = '';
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

    console.log('📺 Using direct screen transition (fallback mode)');
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
        console.log('  - Removed active from:', screen.id);
    });
    targetScreen.classList.add('active');
    console.log('✅ Added active to:', targetScreen.id);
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

function drawCard() {
    console.log('🎯 drawCard called, category:', currentCategory);
    
    // Play card flip sound
    if (typeof soundManager !== 'undefined') {
        soundManager.play('cardFlip');
    }
    
    // ALWAYS use demo data - no API calls!
    console.log('📦 Using DEMO DATA (no database needed)');
    useDemoData();
}

// Use Demo Data (fallback when API is unavailable)
function useDemoData() {
    const statements = DEMO_STATEMENTS[currentCategory] || DEMO_STATEMENTS.normal;
    
    // Get random statement that hasn't been shown
    let availableStatements = statements.filter(s => !shownQuestions.has(s));
    
    // If all shown, reset
    if (availableStatements.length === 0) {
        shownQuestions.clear();
        availableStatements = statements;
    }
    
    const randomStatement = availableStatements[Math.floor(Math.random() * availableStatements.length)];
    
    displayCard({
        text: randomStatement,
        id: randomStatement
    });
}

function displayCard(data) {
    console.log('🎴 displayCard called with data:', data);
    
    const questionText = data.text || data.question;
    
    // Add to shown questions to prevent repeats
    shownQuestions.add(questionText);
    console.log(`✅ Question added to tracking. Total shown: ${shownQuestions.size}`);
    
    console.log('📝 Card details:', { questionText });
    console.log('🔍 DOM Elements:', { 
        cardTypeBadge: !!cardTypeBadge, 
        cardQuestionText: !!cardQuestionText, 
        cardIcon: !!cardIcon,
        cardDeckContainer: !!cardDeckContainer,
        drawnCard: !!drawnCard
    });
    
    // Update card content
    cardTypeBadge.textContent = 'Never Have I Ever';
    cardTypeBadge.className = 'card-type-badge truth';
    cardQuestionText.textContent = questionText;
    cardIcon.textContent = '🙋';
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
    upvoteBtn.addEventListener('click', () => {
        if (upvoteBtn.classList.contains('voted')) return;
        
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        upvoteBtn.classList.add('voted');
        downvoteBtn.classList.remove('voted');
        
        console.log('👍 Upvoted:', currentQuestionId);
    });
}

if (downvoteBtn) {
    downvoteBtn.addEventListener('click', () => {
        if (downvoteBtn.classList.contains('voted')) return;
        
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        downvoteBtn.classList.add('voted');
        upvoteBtn.classList.remove('voted');
        
        console.log('👎 Downvoted:', currentQuestionId);
        
        // Auto load next statement after short delay
        setTimeout(() => {
            drawCard();
        }, 800);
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
