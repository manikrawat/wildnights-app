// Sound Manager
class SoundManager {
    constructor() {
        this.enabled = localStorage.getItem('soundsEnabled') !== 'false';
        this.sounds = {
            // Question selection sounds
            cardFlip: this.createSound('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'), // Card flip
            questionSelect: this.createSound('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'), // Selecting a question
            
            // Answer sounds
            yes: this.createSound('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3'), // Positive answer
            no: this.createSound('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'), // Negative answer
            success: this.createSound('https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3'), // Success/correct
            
            // Navigation sounds
            nextQuestion: this.createSound('https://assets.mixkit.co/active_storage/sfx/2570/2570-preview.mp3'), // Next question
            click: this.createSound('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'), // Generic click
            back: this.createSound('https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3'), // Back button
            
            // Game events
            join: this.createSound('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'), // Player join
            ready: this.createSound('https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3'), // Ready up
            turn: this.createSound('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'), // Turn change
            
            // Special sounds
            timer: this.createSound('https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3'), // Timer tick
            timeout: this.createSound('https://assets.mixkit.co/active_storage/sfx/2574/2574-preview.mp3'), // Time's up
            shot: this.createSound('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3') // Shot penalty
        };
    }

    createSound(url) {
        const audio = new Audio(url);
        audio.volume = 0.3; // 30% volume
        return audio;
    }

    play(soundName) {
        if (!this.enabled || !this.sounds[soundName]) return;
        
        try {
            const sound = this.sounds[soundName].cloneNode();
            sound.volume = 0.3;
            sound.play().catch(e => console.log('Sound play failed:', e));
        } catch (error) {
            console.log('Sound error:', error);
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('soundsEnabled', this.enabled);
        return this.enabled;
    }

    isEnabled() {
        return this.enabled;
    }
}

// Create global sound manager
const soundManager = new SoundManager();
