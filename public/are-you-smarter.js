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
const answerOptions = document.getElementById('answerOptions');
const resetCardBtn = document.getElementById('resetCardBtn');
const nextCardBtn = document.getElementById('nextCardBtn');
const scoreDisplay = document.getElementById('score');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const timerToggle = document.getElementById('timerToggle');
const submitQuestionBtn = document.getElementById('submitQuestionBtn');
const submitModal = document.getElementById('submitModal');
const closeSubmit = document.getElementById('closeSubmit');
const customQuestion = document.getElementById('customQuestion');
const charCount = document.getElementById('charCount');
const correctAnswer = document.getElementById('correctAnswer');
const wrongAnswer1 = document.getElementById('wrongAnswer1');
const wrongAnswer2 = document.getElementById('wrongAnswer2');
const wrongAnswer3 = document.getElementById('wrongAnswer3');
const submitBtn = document.getElementById('submitBtn');

// State
let currentCategory = '';
let currentQuestion = null;
let score = 0;
let gameTimer = null;
let timerEnabled = true;

// DEMO DATA (for testing without database)
const DEMO_TRIVIA = {
    math: [
        { question: "What is 5 x 8?", options: ["40", "35", "45", "50"], correctIndex: 0 },
        { question: "What is 12 + 18?", options: ["28", "30", "32", "26"], correctIndex: 1 },
        { question: "What is 100 - 37?", options: ["63", "73", "67", "53"], correctIndex: 0 },
        { question: "What is 15 ÷ 3?", options: ["3", "5", "6", "4"], correctIndex: 1 },
        { question: "What is 9 x 9?", options: ["72", "81", "90", "63"], correctIndex: 1 }
    ],
    science: [
        { question: "What planet is known as the Red Planet?", options: ["Mars", "Venus", "Jupiter", "Saturn"], correctIndex: 0 },
        { question: "What is H2O?", options: ["Oxygen", "Water", "Hydrogen", "Salt"], correctIndex: 1 },
        { question: "How many bones are in the human body?", options: ["196", "206", "216", "186"], correctIndex: 1 },
        { question: "What gas do plants breathe in?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Helium"], correctIndex: 2 },
        { question: "What is the center of an atom called?", options: ["Electron", "Proton", "Nucleus", "Neutron"], correctIndex: 2 }
    ],
    history: [
        { question: "In what year did World War II end?", options: ["1944", "1945", "1946", "1943"], correctIndex: 1 },
        { question: "Who was the first President of the USA?", options: ["Thomas Jefferson", "George Washington", "Abraham Lincoln", "John Adams"], correctIndex: 1 },
        { question: "What year did the Titanic sink?", options: ["1910", "1911", "1912", "1913"], correctIndex: 2 },
        { question: "Who painted the Mona Lisa?", options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"], correctIndex: 1 },
        { question: "What ancient wonder is in Egypt?", options: ["Colossus", "Pyramids", "Lighthouse", "Gardens"], correctIndex: 1 }
    ],
    geography: [
        { question: "What is the capital of France?", options: ["London", "Paris", "Rome", "Berlin"], correctIndex: 1 },
        { question: "What is the largest ocean?", options: ["Atlantic", "Indian", "Pacific", "Arctic"], correctIndex: 2 },
        { question: "What is the tallest mountain?", options: ["K2", "Everest", "Kilimanjaro", "Denali"], correctIndex: 1 },
        { question: "How many continents are there?", options: ["5", "6", "7", "8"], correctIndex: 2 },
        { question: "What country has the most people?", options: ["India", "China", "USA", "Indonesia"], correctIndex: 1 }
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
    score = 0;
    scoreDisplay.textContent = '0';
    resetCard();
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
        const response = await fetch(`${API_URL}/are-you-smarter/${currentCategory}`);
        const data = await response.json();
        
        if (response.ok) {
            displayQuestion(data);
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
    const questions = DEMO_TRIVIA[currentCategory] || DEMO_TRIVIA.math;
    const randomQ = questions[Math.floor(Math.random() * questions.length)];
    
    displayQuestion(randomQ);
}

// Display Question
function displayQuestion(data) {
    currentQuestion = data;
    questionText.textContent = data.question;
    nextCardBtn.style.display = 'none';
    
    // Create answer buttons
    answerOptions.innerHTML = data.options.map((option, index) => `
        <button class="answer-btn" data-index="${index}">
            ${option}
        </button>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.answer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            checkAnswer(parseInt(btn.dataset.index));
        });
    });
}

// Check Answer
function checkAnswer(selectedIndex) {
    const buttons = document.querySelectorAll('.answer-btn');
    
    // Stop timer
    if (gameTimer) {
        gameTimer.destroy();
        gameTimer = null;
    }
    
    buttons.forEach((btn, index) => {
        btn.disabled = true;
        if (index === currentQuestion.correctIndex) {
            btn.classList.add('correct');
        } else if (index === selectedIndex) {
            btn.classList.add('incorrect');
        }
    });
    
    if (selectedIndex === currentQuestion.correctIndex) {
        score++;
        scoreDisplay.textContent = score;
        if (typeof soundManager !== 'undefined') {
            soundManager.play('success');
        }
    } else {
        if (typeof soundManager !== 'undefined') {
            soundManager.play('click');
        }
        
        // Show shot penalty for wrong answer
        if (typeof ShotPenalty !== 'undefined') {
            setTimeout(() => {
                ShotPenalty.show('Wrong answer! Take a shot!', () => {
                    // Continue after shot
                });
            }, 1000);
        }
    }
    
    nextCardBtn.style.display = 'block';
}

// Start Timer
function startTimer() {
    try {
        if (typeof Timer === 'undefined') {
            console.warn('Timer class not found');
            return;
        }
        
        gameTimer = new Timer(timerDisplay, 30, () => {
            // Time's up! Auto-select wrong answer
            if (gameTimer) {
                gameTimer.destroy();
                gameTimer = null;
            }
            
            const buttons = document.querySelectorAll('.answer-btn');
            buttons.forEach((btn, index) => {
                btn.disabled = true;
                if (index === currentQuestion.correctIndex) {
                    btn.classList.add('correct');
                }
            });
            
            if (typeof ShotPenalty !== 'undefined') {
                ShotPenalty.show('Time\'s up! You took too long!', () => {
                    nextCardBtn.style.display = 'block';
                });
            } else {
                nextCardBtn.style.display = 'block';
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
    nextCardBtn.style.display = 'none';
    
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
    correctAnswer.value = '';
    wrongAnswer1.value = '';
    wrongAnswer2.value = '';
    wrongAnswer3.value = '';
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
    const correct = correctAnswer.value.trim();
    const wrong1 = wrongAnswer1.value.trim();
    const wrong2 = wrongAnswer2.value.trim();
    const wrong3 = wrongAnswer3.value.trim();
    
    if (!question || !correct || !wrong1 || !wrong2 || !wrong3) {
        alert('❌ Please fill in all fields!');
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
        
        const response = await fetch(`${API_URL}/are-you-smarter/custom`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: question,
                correctAnswer: correct,
                wrongAnswers: [wrong1, wrong2, wrong3],
                category: currentCategory
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question submitted successfully!');
            submitModal.classList.add('hidden');
            customQuestion.value = '';
            correctAnswer.value = '';
            wrongAnswer1.value = '';
            wrongAnswer2.value = '';
            wrongAnswer3.value = '';
            charCount.textContent = '0';
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error submitting question:', error);
        alert('❌ Failed to submit question!');
    }
});
