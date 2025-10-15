// ========================================
// ADVANCED EFFECTS SYSTEM
// ========================================

console.log('🎨 effects.js loaded!');

// Confetti System
class ConfettiSystem {
    constructor() {
        this.container = null;
        this.init();
    }
    
    init() {
        // Create confetti container if it doesn't exist
        if (!document.getElementById('confettiContainer')) {
            this.container = document.createElement('div');
            this.container.id = 'confettiContainer';
            this.container.className = 'confetti-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.getElementById('confettiContainer');
        }
    }
    
    burst(count = 100) {
        console.log('🎉 Confetti burst!', count);
        
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                this.createConfetti();
            }, i * 30);
        }
    }
    
    createConfetti() {
        const confetti = document.createElement('div');
        confetti.className = `confetti confetti-${Math.floor(Math.random() * 6) + 1}`;
        
        // Random position
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = -20 + 'px';
        
        // Random size
        const size = Math.random() * 10 + 5;
        confetti.style.width = size + 'px';
        confetti.style.height = size + 'px';
        
        // Random shape
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';
        
        // Random animation duration
        const duration = Math.random() * 2 + 2;
        confetti.style.animationDuration = duration + 's';
        
        this.container.appendChild(confetti);
        
        // Remove after animation
        setTimeout(() => {
            confetti.remove();
        }, duration * 1000);
    }
    
    clear() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Screen Shake Effect
class ScreenShake {
    constructor() {
        this.shaking = false;
    }
    
    shake(duration = 500) {
        if (this.shaking) return;
        
        console.log('💥 Screen shake!');
        this.shaking = true;
        
        document.body.classList.add('shake');
        
        setTimeout(() => {
            document.body.classList.remove('shake');
            this.shaking = false;
        }, duration);
    }
}

// Countdown Audio System
class CountdownAudio {
    constructor() {
        this.audioContext = null;
        this.init();
    }
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('🔊 CountdownAudio initialized');
        } catch (e) {
            console.warn('AudioContext not supported');
        }
    }
    
    beep(frequency = 800, duration = 200) {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration / 1000);
    }
    
    urgentBeep() {
        this.beep(1200, 150);
    }
    
    finalCountdown(seconds) {
        // Beep for each second
        for (let i = 0; i < seconds; i++) {
            setTimeout(() => {
                this.urgentBeep();
                this.showCountdownNumber(seconds - i);
            }, i * 1000);
        }
    }
    
    showCountdownNumber(number) {
        const el = document.createElement('div');
        el.className = 'countdown-number';
        el.textContent = number;
        document.body.appendChild(el);
        
        setTimeout(() => {
            el.remove();
        }, 1000);
    }
}

// Card Flip Animation
function flipCard(element, callback) {
    if (!element) return;
    
    console.log('🎴 Card flip animation');
    element.classList.add('card-flip');
    
    setTimeout(() => {
        if (callback) callback();
    }, 300);
    
    setTimeout(() => {
        element.classList.remove('card-flip');
    }, 600);
}

// Pop-in Animation
function popIn(element) {
    if (!element) return;
    
    element.classList.add('pop-in');
    setTimeout(() => {
        element.classList.remove('pop-in');
    }, 400);
}

// Power-up Notification
function showPowerUp(text, icon = '⚡') {
    console.log('⚡ Power-up:', text);
    
    const badge = document.createElement('div');
    badge.className = 'power-up-badge';
    badge.innerHTML = `<span style="font-size: 3rem;">${icon}</span><br>${text}`;
    document.body.appendChild(badge);
    
    // Play sound
    if (typeof soundManager !== 'undefined') {
        soundManager.play('success');
    }
    
    setTimeout(() => {
        badge.style.animation = 'fadeOut 0.5s ease-out';
        setTimeout(() => {
            badge.remove();
        }, 500);
    }, 2000);
}

// Slide Animation
function slideIn(element, direction = 'left') {
    if (!element) return;
    
    element.classList.add(`slide-in-${direction}`);
    setTimeout(() => {
        element.classList.remove(`slide-in-${direction}`);
    }, 500);
}

// Glow Effect
function addGlow(element) {
    if (!element) return;
    element.classList.add('glow');
}

function removeGlow(element) {
    if (!element) return;
    element.classList.remove('glow');
}

// Bounce Effect
function bounce(element) {
    if (!element) return;
    
    element.classList.add('bounce');
    setTimeout(() => {
        element.classList.remove('bounce');
    }, 1000);
}

// Winner Animation
function showWinner(message = 'YOU WIN!') {
    console.log('👑 Winner animation!');
    
    // Confetti
    if (window.confettiSystem) {
        window.confettiSystem.burst(150);
    }
    
    // Play success sound
    if (typeof soundManager !== 'undefined') {
        soundManager.play('success');
    }
    
    // Show winner message with crown
    const badge = document.createElement('div');
    badge.className = 'power-up-badge';
    badge.innerHTML = `<span class="winner-crown" style="font-size: 4rem;">👑</span><br>${message}`;
    badge.style.background = 'linear-gradient(135deg, #FFD700, #FFA500)';
    document.body.appendChild(badge);
    
    setTimeout(() => {
        badge.style.animation = 'fadeOut 0.5s ease-out';
        setTimeout(() => {
            badge.remove();
        }, 500);
    }, 3000);
}

// Loser Animation
function showLoser(message = 'TAKE A SHOT!') {
    console.log('🍺 Loser animation');
    
    // Shake screen
    if (window.screenShake) {
        window.screenShake.shake(1000);
    }
    
    // Show message
    const badge = document.createElement('div');
    badge.className = 'power-up-badge';
    badge.innerHTML = `<span style="font-size: 4rem;">🍺</span><br>${message}`;
    badge.style.background = 'linear-gradient(135deg, #FF6B6B, #FF8E53)';
    document.body.appendChild(badge);
    
    setTimeout(() => {
        badge.style.animation = 'fadeOut 0.5s ease-out';
        setTimeout(() => {
            badge.remove();
        }, 500);
    }, 3000);
}

// Initialize Global Systems
window.confettiSystem = new ConfettiSystem();
window.screenShake = new ScreenShake();
window.countdownAudio = new CountdownAudio();

// Export functions
window.effects = {
    confetti: (count) => window.confettiSystem.burst(count),
    shake: (duration) => window.screenShake.shake(duration),
    flipCard,
    popIn,
    showPowerUp,
    slideIn,
    addGlow,
    removeGlow,
    bounce,
    showWinner,
    showLoser,
    countdown: (seconds) => window.countdownAudio.finalCountdown(seconds)
};

console.log('✅ Effects system ready!');
