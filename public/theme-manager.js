// Theme Manager - Advanced Theme Customization System
class ThemeManager {
    constructor() {
        this.currentTheme = this.loadTheme();
        this.themes = this.getThemePresets();
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.createThemeToggle();
        this.createThemeSelector();
    }

    getThemePresets() {
        return {
            // Dark Themes
            'neon-purple': {
                name: 'Neon Purple',
                colors: {
                    '--bg-primary': '#0a0a1a',
                    '--bg-secondary': '#1a1a2e',
                    '--bg-card': 'rgba(139, 92, 246, 0.1)',
                    '--bg-hover': 'rgba(139, 92, 246, 0.2)',
                    '--text-primary': '#ffffff',
                    '--text-secondary': '#a0a0ff',
                    '--accent-primary': '#8b5cf6',
                    '--accent-secondary': '#ec4899',
                    '--accent-tertiary': '#06b6d4',
                    '--border-color': 'rgba(139, 92, 246, 0.3)',
                    '--shadow-color': 'rgba(139, 92, 246, 0.5)',
                    '--gradient-primary': 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    '--gradient-secondary': 'linear-gradient(135deg, #1a1a2e, #0a0a1a)'
                }
            },
            'cyber-blue': {
                name: 'Cyber Blue',
                colors: {
                    '--bg-primary': '#0f1419',
                    '--bg-secondary': '#1e293b',
                    '--bg-card': 'rgba(59, 130, 246, 0.1)',
                    '--bg-hover': 'rgba(59, 130, 246, 0.2)',
                    '--text-primary': '#f1f5f9',
                    '--text-secondary': '#94a3b8',
                    '--accent-primary': '#3b82f6',
                    '--accent-secondary': '#06b6d4',
                    '--accent-tertiary': '#8b5cf6',
                    '--border-color': 'rgba(59, 130, 246, 0.3)',
                    '--shadow-color': 'rgba(59, 130, 246, 0.5)',
                    '--gradient-primary': 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                    '--gradient-secondary': 'linear-gradient(135deg, #1e293b, #0f1419)'
                }
            },
            'sunset-orange': {
                name: 'Sunset Orange',
                colors: {
                    '--bg-primary': '#1a0f0f',
                    '--bg-secondary': '#2d1818',
                    '--bg-card': 'rgba(249, 115, 22, 0.1)',
                    '--bg-hover': 'rgba(249, 115, 22, 0.2)',
                    '--text-primary': '#fff7ed',
                    '--text-secondary': '#fed7aa',
                    '--accent-primary': '#f97316',
                    '--accent-secondary': '#eab308',
                    '--accent-tertiary': '#dc2626',
                    '--border-color': 'rgba(249, 115, 22, 0.3)',
                    '--shadow-color': 'rgba(249, 115, 22, 0.5)',
                    '--gradient-primary': 'linear-gradient(135deg, #f97316, #eab308)',
                    '--gradient-secondary': 'linear-gradient(135deg, #2d1818, #1a0f0f)'
                }
            },

            // Light Themes
            'clean-white': {
                name: 'Clean White',
                colors: {
                    '--bg-primary': '#ffffff',
                    '--bg-secondary': '#f8fafc',
                    '--bg-card': 'rgba(0, 0, 0, 0.05)',
                    '--bg-hover': 'rgba(0, 0, 0, 0.1)',
                    '--text-primary': '#1e293b',
                    '--text-secondary': '#64748b',
                    '--accent-primary': '#3b82f6',
                    '--accent-secondary': '#8b5cf6',
                    '--accent-tertiary': '#06b6d4',
                    '--border-color': 'rgba(0, 0, 0, 0.1)',
                    '--shadow-color': 'rgba(0, 0, 0, 0.1)',
                    '--gradient-primary': 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    '--gradient-secondary': 'linear-gradient(135deg, #f8fafc, #ffffff)'
                }
            },
            'soft-green': {
                name: 'Soft Green',
                colors: {
                    '--bg-primary': '#f0fdf4',
                    '--bg-secondary': '#ecfdf5',
                    '--bg-card': 'rgba(34, 197, 94, 0.1)',
                    '--bg-hover': 'rgba(34, 197, 94, 0.15)',
                    '--text-primary': '#14532d',
                    '--text-secondary': '#166534',
                    '--accent-primary': '#22c55e',
                    '--accent-secondary': '#16a34a',
                    '--accent-tertiary': '#15803d',
                    '--border-color': 'rgba(34, 197, 94, 0.2)',
                    '--shadow-color': 'rgba(34, 197, 94, 0.3)',
                    '--gradient-primary': 'linear-gradient(135deg, #22c55e, #16a34a)',
                    '--gradient-secondary': 'linear-gradient(135deg, #ecfdf5, #f0fdf4)'
                }
            },

            // Special Themes
            'party-mode': {
                name: 'Party Mode',
                colors: {
                    '--bg-primary': '#0f0f23',
                    '--bg-secondary': '#1a1a3a',
                    '--bg-card': 'rgba(255, 0, 255, 0.1)',
                    '--bg-hover': 'rgba(255, 0, 255, 0.2)',
                    '--text-primary': '#ffffff',
                    '--text-secondary': '#ff00ff',
                    '--accent-primary': '#ff00ff',
                    '--accent-secondary': '#00ffff',
                    '--accent-tertiary': '#ffff00',
                    '--border-color': 'rgba(255, 0, 255, 0.3)',
                    '--shadow-color': 'rgba(255, 0, 255, 0.5)',
                    '--gradient-primary': 'linear-gradient(45deg, #ff00ff, #00ffff, #ffff00, #ff00ff)',
                    '--gradient-secondary': 'linear-gradient(135deg, #1a1a3a, #0f0f23)'
                }
            },
            'ocean-breeze': {
                name: 'Ocean Breeze',
                colors: {
                    '--bg-primary': '#0c4a6e',
                    '--bg-secondary': '#075985',
                    '--bg-card': 'rgba(6, 182, 212, 0.1)',
                    '--bg-hover': 'rgba(6, 182, 212, 0.2)',
                    '--text-primary': '#ecfeff',
                    '--text-secondary': '#67e8f9',
                    '--accent-primary': '#06b6d4',
                    '--accent-secondary': '#0891b2',
                    '--accent-tertiary': '#0e7490',
                    '--border-color': 'rgba(6, 182, 212, 0.3)',
                    '--shadow-color': 'rgba(6, 182, 212, 0.4)',
                    '--gradient-primary': 'linear-gradient(135deg, #06b6d4, #0891b2)',
                    '--gradient-secondary': 'linear-gradient(135deg, #075985, #0c4a6e)'
                }
            }
        };
    }

    applyTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return;

        const root = document.documentElement;

        // Apply colors
        Object.entries(theme.colors).forEach(([property, value]) => {
            root.style.setProperty(property, value);
        });

        // Update particles based on theme
        this.updateParticles(themeName);

        // Save theme preference
        localStorage.setItem('selectedTheme', themeName);
        this.currentTheme = themeName;

        // Trigger theme change event
        window.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: themeName, colors: theme.colors }
        }));
    }

    updateParticles(themeName) {
        const particlesContainer = document.querySelector('.particles');
        if (particlesContainer) {
            // Remove all theme classes
            Object.keys(this.themes).forEach(theme => {
                particlesContainer.classList.remove(`theme-particles-${theme}`);
            });

            // Add current theme class
            particlesContainer.classList.add(`theme-particles-${themeName}`);
        }
    }

    createThemeToggle() {
        // Theme toggle disabled as requested
        // Keeping for potential future use but hidden
        const toggle = document.createElement('button');
        toggle.id = 'theme-toggle';
        toggle.className = 'theme-toggle';
        toggle.innerHTML = '🌙';
        toggle.title = 'Toggle Dark/Light Mode';
        toggle.style.display = 'none'; // Hidden as requested

        toggle.addEventListener('click', () => {
            const isDark = this.currentTheme.includes('neon') ||
                         this.currentTheme.includes('cyber') ||
                         this.currentTheme.includes('sunset') ||
                         this.currentTheme.includes('party') ||
                         this.currentTheme.includes('ocean');

            if (isDark) {
                this.applyTheme('clean-white');
                toggle.innerHTML = '☀️';
                toggle.title = 'Switch to Dark Mode';
            } else {
                this.applyTheme('neon-purple');
                toggle.innerHTML = '🌙';
                toggle.title = 'Switch to Light Mode';
            }
        });

        document.body.appendChild(toggle);
    }

    createThemeSelector() {
        // Theme selector disabled as requested
        // Keeping for potential future use but hidden
        const selector = document.createElement('div');
        selector.id = 'theme-selector';
        selector.className = 'theme-selector';
        selector.style.display = 'none'; // Hidden as requested

        const title = document.createElement('h3');
        title.textContent = 'Choose Theme';
        selector.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'theme-grid';

        Object.entries(this.themes).forEach(([key, theme]) => {
            const option = document.createElement('div');
            option.className = 'theme-option';
            option.style.background = theme.colors['--gradient-primary'];
            option.title = theme.name;

            const name = document.createElement('span');
            name.textContent = theme.name;

            option.appendChild(name);

            option.addEventListener('click', () => {
                this.applyTheme(key);
                selector.classList.remove('active');
            });

            grid.appendChild(option);
        });

        selector.appendChild(grid);

        // Hide selector toggle button as requested
        const selectorToggle = document.createElement('button');
        selectorToggle.className = 'selector-toggle';
        selectorToggle.innerHTML = '🎨';
        selectorToggle.title = 'Choose Theme';
        selectorToggle.style.display = 'none'; // Hidden as requested

        selectorToggle.addEventListener('click', () => {
            selector.classList.toggle('active');
        });

        document.body.appendChild(selector);
        document.body.appendChild(selectorToggle);

        // Close selector when clicking outside
        document.addEventListener('click', (e) => {
            if (!selector.contains(e.target) && !selectorToggle.contains(e.target)) {
                selector.classList.remove('active');
            }
        });
    }

    loadTheme() {
        const saved = localStorage.getItem('selectedTheme');
        return saved && this.themes[saved] ? saved : 'neon-purple';
    }

    getCurrentTheme() {
        return this.themes[this.currentTheme];
    }
}

// Initialize theme manager when DOM loads
let themeManager;
document.addEventListener('DOMContentLoaded', () => {
    themeManager = new ThemeManager();
});

// Make globally available
window.themeManager = themeManager;
