// Environment Configuration
const ENV_CONFIG = {
    // Automatically detect environment
    isDevelopment: window.location.hostname === 'localhost' || 
                   window.location.hostname === '127.0.0.1',
    
    // API URL based on environment
    getApiUrl() {
        if (this.isDevelopment) {
            return 'http://localhost:3001/api';
        }
        // Production API URL - UPDATE THIS when you deploy!
        return 'https://api.wildnights.app/api';
        // OR use same domain:
        // return window.location.origin + '/api';
    },
    
    // App configuration
    app: {
        name: 'Wild Nights',
        version: '1.0.0',
        minAge: 17
    },
    
    // Feature flags
    features: {
        analytics: !this.isDevelopment,
        crashReporting: !this.isDevelopment,
        debug: this.isDevelopment
    }
};

// Global API URL
const API_URL = ENV_CONFIG.getApiUrl();

// Log environment
if (ENV_CONFIG.features.debug) {
    console.log('🌍 Environment:', ENV_CONFIG.isDevelopment ? 'Development' : 'Production');
    console.log('🔗 API URL:', API_URL);
}

// Export for use in other files
window.ENV_CONFIG = ENV_CONFIG;
window.API_URL = API_URL;
