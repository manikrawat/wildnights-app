// Universal Game Timer System
// 60 seconds to answer 3 questions or take a shot!

console.log('🎯 game-timer.js: Starting to load...');

class GameTimer {
    constructor(onComplete, onUpdate) {
        this.timeLeft = 60;
        this.questionsAnswered = 0;
        this.targetQuestions = 3;
        this.timerInterval = null;
        this.isActive = false;
        this.onComplete = onComplete || (() => {});
        this.onUpdate = onUpdate || (() => {});
        
        this.setupUI();
    }
    
    setupUI() {
        // Check if timer elements exist
        this.timerContainer = document.getElementById('gameTimerContainer');
        this.timerDisplay = document.getElementById('gameTimerDisplay');
        this.scoreContainer = document.getElementById('gameScoreContainer');
        this.scoreDisplay = document.getElementById('gameScoreDisplay');
        
        if (!this.timerContainer) {
            console.warn('Timer container not found');
        }
    }
    
    start() {
        this.timeLeft = 60;
        this.questionsAnswered = 0;
        this.isActive = true;
        
        if (this.timerContainer) {
            this.timerContainer.classList.add('active');
        }
        if (this.scoreContainer) {
            this.scoreContainer.classList.add('active');
        }
        
        this.updateDisplay();
        this.startCountdown();
    }
    
    startCountdown() {
        this.updateDisplay();
        
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            // Countdown audio for last 10 seconds
            if (this.timeLeft <= 10 && this.timeLeft > 0) {
                if (window.countdownAudio) {
                    window.countdownAudio.urgentBeep();
                }
            }
            
            // Screen shake at 5 seconds
            if (this.timeLeft === 5) {
                if (window.screenShake) {
                    window.screenShake.shake(500);
                }
            }
            
            // Warning at 20 seconds
            if (this.timeLeft === 20) {
                if (this.timerContainer) {
                    this.timerContainer.classList.add('timer-urgent');
                    if (this.timerContainer.classList.contains('game-timer-container')) {
                        this.timerContainer.classList.add('urgent-pulse');
                    }
                }
                if (typeof soundManager !== 'undefined') {
                    soundManager.play('click');
                }
            }
            
            // Time's up!
            if (this.timeLeft <= 0) {
                this.end();
            }
        }, 1000);
    }
    
    addQuestion() {
        if (!this.isActive) return;
        
        this.questionsAnswered++;
        this.updateDisplay();
        
        if (typeof soundManager !== 'undefined') {
            soundManager.play('success');
        }
        
        // Don't auto-end when reaching target - keep playing!
        // Only check win condition when timer runs out
        
        this.onUpdate(this.questionsAnswered, this.timeLeft);
    }
    
    updateDisplay() {
        if (this.timerDisplay) {
            this.timerDisplay.textContent = this.timeLeft;
        }
        if (this.scoreDisplay) {
            this.scoreDisplay.textContent = `${this.questionsAnswered}/${this.targetQuestions}`;
        }
    }
    
    end(won = null) {
        this.isActive = false;
        clearInterval(this.timerInterval);
        
        // If won not explicitly set, check if they answered enough questions
        if (won === null) {
            won = this.questionsAnswered >= this.targetQuestions;
        }
        
        if (this.timerContainer) {
            this.timerContainer.classList.remove('active', 'timer-urgent');
        }
        if (this.scoreContainer) {
            this.scoreContainer.classList.remove('active');
        }
        
        this.onComplete(won, this.questionsAnswered);
        
        // Show result
        this.showGameOver(won);
    }
    
    showGameOver(won) {
        const overlay = document.getElementById('gameOverOverlay');
        const title = document.getElementById('gameOverTitle');
        const score = document.getElementById('gameOverScore');
        const message = document.getElementById('gameOverMessage');
        
        if (!overlay) return;
        
        if (won) {
            title.textContent = '🎉 YOU WIN!';
            message.textContent = `You answered ${this.questionsAnswered} questions in time! No shots for you!`;
            
            // Confetti explosion!
            if (window.effects) {
                window.effects.confetti(150);
            }
            
            // Play success sound
            if (typeof soundManager !== 'undefined') {
                soundManager.play('success');
            }
        } else {
            title.textContent = '🍺 TAKE A SHOT!';
            message.textContent = `You only answered ${this.questionsAnswered} question${this.questionsAnswered !== 1 ? 's' : ''}. Need 3 to win!`;
            
            // Screen shake on loss
            if (window.effects) {
                window.effects.shake(1000);
            }
        }
        
        score.textContent = `${this.questionsAnswered}/${this.targetQuestions}`;
        overlay.classList.add('active');
        
        // Add animation to overlay
        if (window.effects) {
            window.effects.popIn(overlay);
        }
    }
    
    reset() {
        this.timeLeft = 60;
        this.questionsAnswered = 0;
        this.isActive = false;
        clearInterval(this.timerInterval);
        
        if (this.timerContainer) {
            this.timerContainer.classList.remove('active', 'timer-urgent');
        }
        if (this.scoreContainer) {
            this.scoreContainer.classList.remove('active');
        }
        
        const overlay = document.getElementById('gameOverOverlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
        
        this.updateDisplay();
    }
    
    pause() {
        clearInterval(this.timerInterval);
        this.isActive = false;
    }
    
    resume() {
        if (this.timeLeft > 0) {
            this.isActive = true;
            this.startCountdown();
        }
    }
}

// Global timer instance (can be used across games)
let gameTimer = null;

function initGameTimer(onComplete, onUpdate) {
    console.log('🎯 initGameTimer called');
    gameTimer = new GameTimer(onComplete, onUpdate);
    console.log('✅ GameTimer instance created:', gameTimer);
    return gameTimer;
}

// Make function globally available
window.initGameTimer = initGameTimer;
console.log('📢 game-timer.js loaded! initGameTimer is now available globally.');

// Setup game over buttons
document.addEventListener('DOMContentLoaded', () => {
    const playAgainBtn = document.getElementById('gameOverPlayAgain');
    const backBtn = document.getElementById('gameOverBack');
    
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', () => {
            const overlay = document.getElementById('gameOverOverlay');
            if (overlay) {
                overlay.classList.remove('active');
            }
            if (gameTimer) {
                gameTimer.reset();
                gameTimer.start();
            }
            // Reload first question
            if (typeof loadStatement === 'function') loadStatement();
            if (typeof loadQuestion === 'function') loadQuestion();
            if (typeof drawCard === 'function') drawCard('truths');
        });
    }
    
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            const overlay = document.getElementById('gameOverOverlay');
            if (overlay) {
                overlay.classList.remove('active');
            }
            if (gameTimer) {
                gameTimer.reset();
            }
            // Go back to category selection or home
            const homeScreen = document.getElementById('homeScreen');
            const gameScreen = document.getElementById('gameScreen');
            if (homeScreen && gameScreen) {
                gameScreen.classList.remove('active');
                homeScreen.classList.add('active');
            }
        });
    }
});
