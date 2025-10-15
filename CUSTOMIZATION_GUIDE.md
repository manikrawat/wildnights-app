# 🎨 UI Customization Guide

## Quick Customization Options

Want to personalize your Truth or Dare game? Here's how to customize every aspect of the UI!

---

## 🎨 Color Schemes

### Change Main Colors

**Location:** `public/styles.css`

#### Background Gradient
```css
/* Line ~9 */
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Try these alternatives: */

/* Ocean Blue */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Sunset Orange */
background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);

/* Forest Green */
background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);

/* Night Sky */
background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);

/* Rose Gold */
background: linear-gradient(135deg, #ed4264 0%, #ffedbc 100%);
```

#### Button Colors
```css
/* Truth Button - Line ~263 */
.truth-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Dare Button - Line ~269 */
.dare-btn {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

/* Change to match your theme */
```

---

## ✨ Animation Speed

### Slow Down or Speed Up Animations

**Location:** `public/styles.css`

```css
/* Title Float - Line ~80 */
animation: titleFloat 3s ease-in-out infinite;
/* Change 3s to 5s for slower, 1s for faster */

/* Icon Bounce - Line ~149 */
animation: iconBounce 2s ease-in-out infinite;
/* Adjust timing as needed */

/* Particle Float - Line ~56 */
animation: float 15s infinite ease-in-out;
/* Change 15s to control particle speed */

/* Button Glow - Line ~266 */
animation: pulseGlow 3s ease-in-out infinite;
/* Adjust for faster/slower pulsing */
```

---

## 🎭 Disable Specific Effects

### Turn Off Animations

**Location:** `public/styles.css`

#### Disable Floating Particles
```css
/* Line ~42 - Comment out or delete */
.particles {
    display: none; /* Add this line */
}
```

#### Disable Title Float
```css
/* Line ~80 - Remove animation */
.title {
    animation: none; /* Change from titleFloat */
}
```

#### Disable Icon Bounce
```css
/* Line ~149 - Remove animation */
.category-icon {
    animation: none;
}
```

#### Disable Button Glow
```css
/* Line ~266 & ~272 - Remove animation */
.truth-btn, .dare-btn {
    animation: none;
}
```

---

## 🔤 Typography

### Change Fonts

**Location:** `public/index.html` (line 8) and `public/styles.css`

#### Use Different Google Font
```html
<!-- Replace in index.html -->
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700&display=swap" rel="stylesheet">
```

```css
/* Update in styles.css */
body {
    font-family: 'Montserrat', sans-serif;
}
```

#### Popular Font Alternatives
- **Montserrat** - Modern and clean
- **Raleway** - Elegant and thin
- **Roboto** - Professional and readable
- **Playfair Display** - Elegant serif
- **Oswald** - Bold and impactful

### Change Font Sizes
```css
/* Title - Line ~75 */
.title {
    font-size: 3.5rem; /* Change to 4rem for larger */
}

/* Question Text - Line ~376 */
.card-question {
    font-size: 2rem; /* Adjust as needed */
}

/* Button Text - Line ~293 */
.choice-text {
    font-size: 1.8rem; /* Modify for preference */
}
```

---

## 🎪 Particle Effects

### Adjust Particle Count

**Location:** `public/index.html`

```html
<!-- Add more particles (lines 12-23) -->
<div class="particles">
    <div class="particle"></div>
    <div class="particle"></div>
    <!-- Add more divs for more particles -->
    <div class="particle"></div>
</div>
```

### Change Particle Appearance
```css
/* Line ~52 in styles.css */
.particle {
    background: rgba(255, 255, 255, 0.3); /* Change color/opacity */
    border-radius: 50%; /* Change to 0% for squares */
}
```

---

## 💫 Hover Effects

### Adjust Hover Intensity

**Location:** `public/styles.css`

#### Category Cards
```css
/* Line ~131 */
.category-card:hover {
    transform: translateY(-15px) scale(1.02);
    /* Reduce numbers for subtler effect */
    /* transform: translateY(-5px) scale(1.01); */
}
```

#### Choice Buttons
```css
/* Line ~254 */
.choice-btn:hover {
    transform: translateY(-15px) scale(1.08) rotate(2deg);
    /* Adjust values for different intensity */
}
```

---

## 🎨 Card Styling

### Question Card Appearance

**Location:** `public/styles.css`

```css
/* Line ~300 */
.question-card {
    background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
    border-radius: 30px; /* Adjust roundness */
    padding: 60px; /* Change spacing */
    border: 3px solid rgba(255, 255, 255, 0.5); /* Border style */
}
```

### Category Card Styling
```css
/* Line ~103 */
.category-card {
    border-radius: 20px; /* Adjust corners */
    padding: 40px 30px; /* Change spacing */
}
```

---

## 🌈 Shadow Effects

### Adjust Shadow Depth

```css
/* Subtle Shadows */
box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);

/* Medium Shadows */
box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);

/* Deep Shadows */
box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);

/* Colored Shadows */
box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
```

---

## 🎯 Button Customization

### Change Button Shapes

```css
/* Rounded Buttons */
border-radius: 25px;

/* Pill-Shaped */
border-radius: 50px;

/* Sharp Corners */
border-radius: 5px;

/* Circles */
border-radius: 50%;
```

### Button Sizes
```css
/* Small */
padding: 30px 40px;
font-size: 1.2rem;

/* Medium (current) */
padding: 50px 70px;
font-size: 1.8rem;

/* Large */
padding: 70px 100px;
font-size: 2.2rem;
```

---

## 🎨 Theme Presets

### Ready-to-Use Color Schemes

#### Dark Mode
```css
body {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}
.category-card {
    background: #0f3460;
    color: white;
}
```

#### Pastel Theme
```css
body {
    background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}
.truth-btn {
    background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}
.dare-btn {
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
}
```

#### Neon Theme
```css
body {
    background: linear-gradient(135deg, #0f0c29 0%, #302b63 100%);
}
.truth-btn {
    background: linear-gradient(135deg, #f953c6 0%, #b91d73 100%);
}
.dare-btn {
    background: linear-gradient(135deg, #00f260 0%, #0575e6 100%);
}
```

---

## 📱 Mobile Adjustments

### Optimize for Mobile

**Location:** `public/styles.css` (line ~695)

```css
@media (max-width: 768px) {
    .title {
        font-size: 2rem; /* Smaller on mobile */
    }
    
    .choice-btn {
        padding: 30px; /* Reduce padding */
    }
    
    .particle {
        display: none; /* Hide particles on mobile */
    }
}
```

---

## 🎪 Advanced Customizations

### Add Your Logo

**Location:** `public/index.html`

```html
<!-- Add before title (line ~29) -->
<img src="your-logo.png" alt="Logo" style="width: 100px; margin-bottom: 20px;">
<h1 class="title">🎮 Truth or Dare</h1>
```

### Custom Emojis

**Location:** `public/index.html`

```html
<!-- Change category icons (lines 21, 27, 33, 39) -->
<div class="category-icon">😊</div> <!-- Change to any emoji -->
```

### Background Image

**Location:** `public/styles.css`

```css
body {
    background: 
        linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%),
        url('your-image.jpg');
    background-size: cover;
    background-attachment: fixed;
}
```

---

## 🔧 Quick Tips

### Best Practices
✅ **Test on mobile** after changes  
✅ **Keep animations subtle** for better UX  
✅ **Maintain contrast** for readability  
✅ **Use web-safe fonts** as fallbacks  
✅ **Optimize images** for faster loading  

### Common Mistakes to Avoid
❌ Too many animations (overwhelming)  
❌ Low contrast text (hard to read)  
❌ Huge file sizes (slow loading)  
❌ Breaking responsive design  
❌ Removing accessibility features  

---

## 🎉 Save Your Changes

After making changes:

1. **Save the file** (Cmd/Ctrl + S)
2. **Refresh browser** (Cmd/Ctrl + R)
3. **Clear cache** if needed (Cmd/Ctrl + Shift + R)
4. **Test on mobile** devices

---

## 📚 Resources

### Learn More
- [CSS Gradients](https://cssgradient.io/)
- [Google Fonts](https://fonts.google.com/)
- [Cubic-Bezier](https://cubic-bezier.com/)
- [Color Palettes](https://coolors.co/)

---

**Happy Customizing! 🎨**

Make the game truly yours with these customization options!
