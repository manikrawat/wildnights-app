// ========================================
// UTILITY FUNCTIONS
// ========================================

console.log('🛠️ utils.js loaded');

// Error Handling
class ErrorHandler {
    static show(message, type = 'error') {
        console.error('Error:', message);
        
        // Create or get error container
        let errorContainer = document.getElementById('errorContainer');
        if (!errorContainer) {
            errorContainer = document.createElement('div');
            errorContainer.id = 'errorContainer';
            errorContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 350px;
            `;
            document.body.appendChild(errorContainer);
        }
        
        // Create error message
        const errorEl = document.createElement('div');
        errorEl.className = `error-toast ${type}`;
        errorEl.style.cssText = `
            background: ${type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#4CAF50'};
            color: white;
            padding: 15px 20px;
            margin-bottom: 10px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            animation: slideInRight 0.3s ease-out;
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        
        const icon = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
        errorEl.innerHTML = `
            <span style="font-size: 1.5rem;">${icon}</span>
            <span style="flex: 1;">${message}</span>
            <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; padding: 0; line-height: 1;">×</button>
        `;
        
        errorContainer.appendChild(errorEl);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            errorEl.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => errorEl.remove(), 300);
        }, 5000);
    }
    
    static handle(error, userMessage = 'Something went wrong. Please try again.') {
        console.error('Caught error:', error);
        
        // Log to crash reporting service if available
        if (window.Sentry) {
            Sentry.captureException(error);
        }
        
        // Show user-friendly message
        this.show(userMessage, 'error');
    }
}

// Add error toast animation styles
if (!document.getElementById('errorStyles')) {
    const style = document.createElement('style');
    style.id = 'errorStyles';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Loading State Manager
class LoadingManager {
    static show(message = 'Loading...') {
        let loader = document.getElementById('globalLoader');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'globalLoader';
            loader.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                backdrop-filter: blur(5px);
            `;
            loader.innerHTML = `
                <div style="text-align: center; color: white;">
                    <div class="spinner" style="
                        width: 60px;
                        height: 60px;
                        border: 5px solid rgba(255,255,255,0.3);
                        border-top-color: white;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 20px;
                    "></div>
                    <p id="loaderMessage" style="font-size: 1.2rem; font-weight: 500;">${message}</p>
                </div>
            `;
            document.body.appendChild(loader);
            
            // Add spin animation
            if (!document.getElementById('spinStyles')) {
                const style = document.createElement('style');
                style.id = 'spinStyles';
                style.textContent = `
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `;
                document.head.appendChild(style);
            }
        } else {
            loader.style.display = 'flex';
            const msg = document.getElementById('loaderMessage');
            if (msg) msg.textContent = message;
        }
    }
    
    static hide() {
        const loader = document.getElementById('globalLoader');
        if (loader) {
            loader.style.display = 'none';
        }
    }
    
    static update(message) {
        const msg = document.getElementById('loaderMessage');
        if (msg) msg.textContent = message;
    }
}

// API Fetch Wrapper with Error Handling
async function fetchAPI(url, options = {}) {
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error('API Error:', error);
        
        // Network error
        if (error.message.includes('Failed to fetch')) {
            ErrorHandler.show('Network error. Please check your connection.', 'error');
        }
        // Timeout
        else if (error.name === 'AbortError') {
            ErrorHandler.show('Request timeout. Please try again.', 'warning');
        }
        // Other errors
        else {
            ErrorHandler.show('Unable to load data. Please try again.', 'error');
        }
        
        return { success: false, error: error.message };
    }
}

// Retry logic for failed requests
async function fetchWithRetry(url, options = {}, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        const result = await fetchAPI(url, options);
        if (result.success) {
            return result;
        }
        
        // Wait before retry (exponential backoff)
        if (i < maxRetries - 1) {
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }
    
    return { success: false, error: 'Max retries exceeded' };
}

// Local Storage Helper
class Storage {
    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    }
    
    static get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Storage error:', e);
            return defaultValue;
        }
    }
    
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    }
    
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    }
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Random element from array
function randomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Shuffle array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Check if mobile
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Vibrate (if supported)
function vibrate(duration = 50) {
    if ('vibrate' in navigator) {
        navigator.vibrate(duration);
    }
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        ErrorHandler.show('Copied to clipboard!', 'success');
        return true;
    } catch (e) {
        ErrorHandler.show('Failed to copy', 'error');
        return false;
    }
}

// Export globals
window.ErrorHandler = ErrorHandler;
window.LoadingManager = LoadingManager;
window.fetchAPI = fetchAPI;
window.fetchWithRetry = fetchWithRetry;
window.Storage = Storage;
window.debounce = debounce;
window.throttle = throttle;
window.randomElement = randomElement;
window.shuffleArray = shuffleArray;
window.isMobile = isMobile;
window.vibrate = vibrate;
window.copyToClipboard = copyToClipboard;

console.log('✅ Utility functions ready!');
