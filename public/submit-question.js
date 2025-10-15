// Submit Question - Client-side JavaScript

const form = document.getElementById('submissionForm');
const gameSelect = document.getElementById('game');
const typeGroup = document.getElementById('typeGroup');
const textArea = document.getElementById('text');
const charCount = document.getElementById('charCount');
const message = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');

// Show/hide type selector for Truth or Dare
gameSelect.addEventListener('change', (e) => {
    typeGroup.style.display = e.target.value === 'truth-or-dare' ? 'block' : 'none';
});

// Character counter
textArea.addEventListener('input', (e) => {
    const count = e.target.value.length;
    charCount.textContent = count;
    
    if (count > 500) {
        charCount.style.color = 'var(--accent-red)';
    } else if (count > 450) {
        charCount.style.color = 'var(--accent-orange)';
    } else {
        charCount.style.color = 'var(--text-secondary)';
    }
});

// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Submitting...';
    message.style.display = 'none';
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Remove type if not Truth or Dare
    if (data.game !== 'truth-or-dare') {
        delete data.type;
    }
    
    try {
        const response = await fetch('/api/submit-question', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Success
            message.className = 'message success';
            message.textContent = '✅ ' + (result.message || 'Question submitted successfully!');
            message.style.display = 'block';
            
            // Reset form
            form.reset();
            charCount.textContent = '0';
            typeGroup.style.display = 'none';
            
            // Play success sound if available
            if (typeof soundManager !== 'undefined') {
                soundManager.play('success');
            }
            
            // Scroll to message
            message.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
        } else {
            // Error
            message.className = 'message error';
            message.textContent = '❌ ' + (result.error || 'Submission failed. Please try again.');
            message.style.display = 'block';
            
            // Play error sound if available
            if (typeof soundManager !== 'undefined') {
                soundManager.play('click');
            }
        }
        
    } catch (error) {
        console.error('Submission error:', error);
        message.className = 'message error';
        message.textContent = '❌ Network error. Please check your connection and try again.';
        message.style.display = 'block';
    } finally {
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Question';
    }
});

// Prevent multiple rapid submissions
let lastSubmitTime = 0;
form.addEventListener('submit', (e) => {
    const now = Date.now();
    if (now - lastSubmitTime < 2000) {
        e.preventDefault();
        message.className = 'message error';
        message.textContent = '⚠️ Please wait a moment before submitting again.';
        message.style.display = 'block';
        return false;
    }
    lastSubmitTime = now;
});

// Auto-hide message after 10 seconds
function autoHideMessage() {
    setTimeout(() => {
        if (message.classList.contains('success')) {
            message.style.display = 'none';
        }
    }, 10000);
}

// Call after showing message
const originalDisplay = message.style.display;
Object.defineProperty(message.style, 'display', {
    set(value) {
        originalDisplay.call(this, value);
        if (value === 'block') {
            autoHideMessage();
        }
    },
    get() {
        return originalDisplay;
    }
});
