// Game Enhancements - Instruction Cards, Timer, Shot Penalties

// Game Instructions Data
const gameInstructions = {
    'truth-or-dare': {
        icon: '🎭',
        title: 'Truth or Dare',
        subtitle: 'Choose wisely!',
        rules: [
            'Choose Truth or Dare.',
            'If you choose Truth, you must tell the full story — no hiding details.',
            'If you choose Dare, complete the challenge completely.',
            'You have 30 seconds to respond.',
            'If you skip, lie, or fail — take a shot! 🥃',
            'Play fair, have fun, and be respectful to everyone.'
        ]
    },
    'never-have-i-ever': {
        icon: '🙋',
        title: 'Never Have I Ever',
        subtitle: 'Share your secrets!',
        rules: [
            'Read the statement out loud.',
            'If you\'ve done it, take a drink and share the story!',
            'If you haven\'t done it, stay quiet.',
            'You have 30 seconds to respond.',
            'Be honest - no judgment allowed!',
            'Most drinks = Most adventurous! 🎉'
        ]
    },
    'most-likely-to': {
        icon: '👥',
        title: 'Most Likely To',
        subtitle: 'Who\'s most likely?',
        rules: [
            'Read the question to the group',
            'Everyone points at someone',
            'Person with most votes drinks',
            'You have 30 seconds to vote',
            'Ties = Everyone drinks! 🍻'
        ]
    },
    'finish-sentence': {
        icon: '✍️',
        title: 'Finish the Sentence',
        subtitle: 'Complete the thought!',
        rules: [
            'Read the prompt out loud',
            'Complete the sentence creatively',
            'You have 30 seconds to answer',
            'Can\'t think of anything = Shot! 🥃',
            'Funniest answer wins!'
        ]
    },
    'would-you-rather': {
        icon: '🤔',
        title: 'Would You Rather',
        subtitle: 'Make your choice!',
        rules: [
            'Read both options carefully',
            'Choose one and explain why',
            'You have 30 seconds to decide',
            'Can\'t choose = Take a shot! 🥃',
            'Debate and have fun!'
        ]
    },
    'are-you-smarter': {
        icon: '🎓',
        title: 'Are You Smarter?',
        subtitle: 'Test your knowledge!',
        rules: [
            'Read the question carefully',
            'Choose the correct answer',
            'You have 30 seconds to answer',
            'Wrong answer = Take a shot! 🥃',
            'Most correct = Smartest! 🏆'
        ]
    }
};

// Instruction Card Manager
class InstructionCard {
    constructor(gameType) {
        this.gameType = gameType;
        this.overlay = null;
        this.card = null;
        this.onStart = null;
    }

    show(onStartCallback) {
        this.onStart = onStartCallback;
        this.create();
        this.animate();
    }

    create() {
        const instructions = gameInstructions[this.gameType];
        if (!instructions) return;

        // Create overlay
        this.overlay = document.createElement('div');
        this.overlay.className = 'blur-overlay';
        
        // Create card
        this.card = document.createElement('div');
        this.card.className = 'instruction-card';
        this.card.innerHTML = `
            <div class="instruction-card-header">
                <div class="instruction-card-icon">${instructions.icon}</div>
                <h2 class="instruction-card-title">${instructions.title}</h2>
                <p class="instruction-card-subtitle">${instructions.subtitle}</p>
            </div>
            
            <div class="instruction-card-body">
                <ul class="instruction-list">
                    ${instructions.rules.map(rule => `<li>${rule}</li>`).join('')}
                </ul>
            </div>
            
            <div class="instruction-card-footer">
                <button class="start-game-btn" id="startGameNow">
                    Let's Play! 🎮
                </button>
            </div>
        `;

        document.body.appendChild(this.overlay);
        document.body.appendChild(this.card);

        // Add event listener
        document.getElementById('startGameNow').addEventListener('click', () => {
            this.hide();
        });

        // Play sound if available
        if (typeof soundManager !== 'undefined') {
            soundManager.play('cardFlip');
        }
    }

    animate() {
        setTimeout(() => {
            this.overlay.classList.add('active');
            this.card.classList.add('active');
        }, 10);
    }

    hide() {
        // Add closing class for reverse genie animation
        this.card.classList.add('closing');
        this.overlay.classList.remove('active');
        
        // Wait for genie animation to complete (600ms)
        setTimeout(() => {
            this.overlay.remove();
            this.card.remove();
            if (this.onStart) this.onStart();
        }, 600);

        // Play sound if available
        if (typeof soundManager !== 'undefined') {
            soundManager.play('success');
        }
    }
}

// Timer Manager
class GameTimer {
    constructor(duration = 30) {
        this.duration = duration;
        this.remaining = duration;
        this.interval = null;
        this.element = null;
        this.onTimeout = null;
        this.isRunning = false;
    }

    create() {
        this.element = document.createElement('div');
        this.element.className = 'game-timer';
        this.element.innerHTML = `
            <svg class="timer-circle" width="80" height="80">
                <circle class="timer-bg" cx="40" cy="40" r="35"></circle>
                <circle class="timer-progress" cx="40" cy="40" r="35"></circle>
            </svg>
            <div class="timer-text">${this.duration}</div>
            <div class="timer-label">seconds</div>
        `;
        document.body.appendChild(this.element);
    }

    start(onTimeoutCallback) {
        if (this.isRunning) return;
        
        this.onTimeout = onTimeoutCallback;
        this.remaining = this.duration;
        this.isRunning = true;

        if (!this.element) {
            this.create();
        }

        this.update();
        this.interval = setInterval(() => {
            this.remaining--;
            this.update();

            if (this.remaining <= 0) {
                this.timeout();
            }
        }, 1000);
    }

    update() {
        const text = this.element.querySelector('.timer-text');
        const progress = this.element.querySelector('.timer-progress');
        const circle = this.element.querySelector('.timer-circle');

        text.textContent = this.remaining;

        // Calculate progress
        const percentage = this.remaining / this.duration;
        const offset = 220 - (220 * percentage);
        progress.style.strokeDashoffset = offset;

        // Change color based on time
        circle.classList.remove('warning', 'danger');
        if (this.remaining <= 5) {
            circle.classList.add('danger');
        } else if (this.remaining <= 10) {
            circle.classList.add('warning');
        }

        // Play tick sound at 5 seconds
        if (this.remaining === 5 && typeof soundManager !== 'undefined') {
            soundManager.play('timer');
        }
        
        // Play tick sound every second when under 5 seconds
        if (this.remaining <= 5 && this.remaining > 0 && typeof soundManager !== 'undefined') {
            soundManager.play('timer');
        }
    }

    stop() {
        this.isRunning = false;
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    reset() {
        this.stop();
        this.remaining = this.duration;
        if (this.element) {
            this.update();
        }
    }

    timeout() {
        this.stop();
        
        // Play timeout sound
        if (typeof soundManager !== 'undefined') {
            soundManager.play('timeout');
        }
        
        if (this.onTimeout) {
            this.onTimeout();
        }
    }

    destroy() {
        this.stop();
        if (this.element) {
            this.element.remove();
            this.element = null;
        }
    }
}

// Shot Penalty Manager
class ShotPenalty {
    static show(reason = 'Time\'s up!', callback) {
        const overlay = document.createElement('div');
        overlay.className = 'blur-overlay active';

        const penalty = document.createElement('div');
        penalty.className = 'shot-penalty';
        penalty.innerHTML = `
            <div class="shot-penalty-icon">🥃</div>
            <h2 class="shot-penalty-title">TAKE A SHOT!</h2>
            <p class="shot-penalty-text">${reason}</p>
            <button class="shot-penalty-btn" id="shotTaken">
                I Took It! 🍻
            </button>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(penalty);

        setTimeout(() => {
            penalty.classList.add('active');
        }, 10);

        // Play shot penalty sound
        if (typeof soundManager !== 'undefined') {
            soundManager.play('shot');
        }

        document.getElementById('shotTaken').addEventListener('click', () => {
            overlay.classList.remove('active');
            penalty.classList.remove('active');

            setTimeout(() => {
                overlay.remove();
                penalty.remove();
                if (callback) callback();
            }, 300);

            // Play sound if available
            if (typeof soundManager !== 'undefined') {
                soundManager.play('success');
            }
        });
    }
}

// Helper function to detect game type from URL
function detectGameType() {
    const path = window.location.pathname;
    
    if (path.includes('index.html') || path === '/' || path.includes('truth-or-dare')) {
        return 'truth-or-dare';
    } else if (path.includes('never-have-i-ever')) {
        return 'never-have-i-ever';
    } else if (path.includes('most-likely-to')) {
        return 'most-likely-to';
    } else if (path.includes('finish-sentence')) {
        return 'finish-sentence';
    } else if (path.includes('would-you-rather')) {
        return 'would-you-rather';
    } else if (path.includes('are-you-smarter')) {
        return 'are-you-smarter';
    }
    
    return null;
}

// Page Transition Manager
class PageTransitionManager {
    static init() {
        this.createTransitionOverlay();
        this.addTransitionStyles();
    }

    static createTransitionOverlay() {
        if (document.getElementById('transition-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'transition-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--gradient-primary);
            z-index: 9999;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.6s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(2px);
        `;

        // Add animated elements to the overlay
        const spinner = document.createElement('div');
        spinner.className = 'transition-spinner';
        spinner.style.cssText = `
            width: 80px;
            height: 80px;
            border: 3px solid rgba(255, 255, 255, 0.1);
            border-top: 3px solid var(--text-primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
        `;

        const text = document.createElement('div');
        text.className = 'transition-text';
        text.textContent = 'Loading...';
        text.style.cssText = `
            color: var(--text-primary);
            font-size: 1.2rem;
            font-weight: 600;
            margin-top: 20px;
            text-align: center;
            opacity: 0.8;
        `;

        overlay.appendChild(spinner);
        overlay.appendChild(text);

        document.body.appendChild(overlay);
    }

    static addTransitionStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .page-transition-enter {
                animation: enhancedSlideIn 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }

            .page-transition-exit {
                animation: enhancedSlideOut 0.6s cubic-bezier(0.55, 0, 0.68, 0.53);
            }

            @keyframes enhancedSlideIn {
                0% {
                    opacity: 0;
                    transform: translateX(100px) scale(0.9);
                }
                50% {
                    opacity: 0.7;
                    transform: translateX(-10px) scale(1.02);
                }
                100% {
                    opacity: 1;
                    transform: translateX(0) scale(1);
                }
            }

            @keyframes enhancedSlideOut {
                0% {
                    opacity: 1;
                    transform: translateX(0) scale(1);
                }
                50% {
                    opacity: 0.3;
                    transform: translateX(-50px) scale(0.98);
                }
                100% {
                    opacity: 0;
                    transform: translateX(-100px) scale(0.95);
                }
            }

            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }

            .game-card-entrance {
                animation: enhancedCardEntrance 1s cubic-bezier(0.34, 1.56, 0.64, 1);
            }

            @keyframes enhancedCardEntrance {
                0% {
                    opacity: 0;
                    transform: scale(0.2) rotate(-15deg) translateY(50px);
                }
                30% {
                    opacity: 0.7;
                    transform: scale(1.1) rotate(3deg) translateY(-10px);
                }
                60% {
                    opacity: 0.9;
                    transform: scale(0.95) rotate(-1deg) translateY(5px);
                }
                100% {
                    opacity: 1;
                    transform: scale(1) rotate(0deg) translateY(0);
                }
            }

            .stagger-animation {
                animation: enhancedStaggerIn 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }

            .stagger-animation:nth-child(1) { animation-delay: 0.1s; }
            .stagger-animation:nth-child(2) { animation-delay: 0.2s; }
            .stagger-animation:nth-child(3) { animation-delay: 0.3s; }
            .stagger-animation:nth-child(4) { animation-delay: 0.4s; }
            .stagger-animation:nth-child(5) { animation-delay: 0.5s; }
            .stagger-animation:nth-child(6) { animation-delay: 0.6s; }

            @keyframes enhancedStaggerIn {
                0% {
                    opacity: 0;
                    transform: translateY(30px) scale(0.9);
                }
                60% {
                    opacity: 0.8;
                    transform: translateY(-5px) scale(1.02);
                }
                100% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .pulse-glow {
                animation: enhancedPulseGlow 2s ease-in-out infinite;
            }

            @keyframes enhancedPulseGlow {
                0%, 100% {
                    box-shadow: 0 0 20px var(--shadow-color);
                }
                50% {
                    box-shadow: 0 0 40px var(--shadow-color), 0 0 60px var(--shadow-color);
                }
            }

            .float-animation {
                animation: enhancedFloat 4s ease-in-out infinite;
            }

            @keyframes enhancedFloat {
                0%, 100% {
                    transform: translateY(0px) rotate(0deg);
                }
                25% {
                    transform: translateY(-8px) rotate(1deg);
                }
                75% {
                    transform: translateY(-12px) rotate(-1deg);
                }
            }

            /* Enhanced hover effects */
            .category-card:hover {
                transform: translateY(-12px) scale(1.02);
                box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4), 0 0 40px var(--shadow-color);
            }

            .category-card:hover .category-icon {
                transform: scale(1.1) rotate(5deg);
                filter: drop-shadow(0 0 10px var(--accent-primary));
            }

            .back-to-games-btn:hover {
                transform: translateX(-8px) scale(1.05);
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            }
        `;
        document.head.appendChild(style);
    }

    static transitionTo(element, callback, customText = 'Loading...') {
        const overlay = document.getElementById('transition-overlay');
        if (!overlay) return;

        // Update loading text if provided
        const textElement = overlay.querySelector('.transition-text');
        if (textElement && customText) {
            textElement.textContent = customText;
        }

        // Add exit animation to current content
        document.querySelectorAll('.screen.active').forEach(screen => {
            screen.classList.add('page-transition-exit');
        });

        setTimeout(() => {
            // Hide current content
            document.querySelectorAll('.screen').forEach(screen => {
                screen.classList.remove('active');
            });

            // Show enhanced transition overlay
            overlay.style.opacity = '1';
            overlay.style.visibility = 'visible';

            setTimeout(() => {
                // Show new content with enhanced entrance
                element.classList.add('active', 'page-transition-enter');

                // Hide overlay with fade effect
                setTimeout(() => {
                    overlay.style.opacity = '0';

                    setTimeout(() => {
                        overlay.style.visibility = 'hidden';
                        if (callback) callback();
                    }, 600);
                }, 400);
            }, 800); // Longer delay for more dramatic effect
        }, 400);
    }
}

// Make classes globally available
window.InstructionCard = InstructionCard;
window.GameTimer = GameTimer;
window.ShotPenalty = ShotPenalty;
window.PageTransitionManager = PageTransitionManager;
window.detectGameType = detectGameType;

// Export for use in other files (Node.js)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { InstructionCard, GameTimer, ShotPenalty, PageTransitionManager, detectGameType };
}

console.log('✅ Game enhancements loaded:', {
    InstructionCard: typeof InstructionCard,
    GameTimer: typeof GameTimer,
    ShotPenalty: typeof ShotPenalty,
    PageTransitionManager: typeof PageTransitionManager
});
