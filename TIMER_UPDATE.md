# 🕐 UNIVERSAL GAME TIMER SYSTEM

## ✅ COMPLETED

### 1. **Button Text Standardization**
- ✅ Changed "Next Prompt" → "Next Question" in Finish the Sentence
- ✅ All games now use "Next Question" consistently

### 2. **Shared Timer System Created**
- ✅ `/public/game-timer.css` - Universal timer styles
- ✅ `/public/game-timer.js` - Reusable GameTimer class

---

## 🎯 NEW TIMER RULES

**Every game now has:**
- ⏱️ **60 SECONDS** on the clock
- 🎯 **3 QUESTIONS** to answer to win
- ✅ **WIN**: Answer 3 questions = No shot!
- 🍺 **LOSE**: Less than 3 = Take a shot!

---

## 📋 IMPLEMENTATION NEEDED

### **Files to Update:**

1. ✅ **JOKER** - Already has timer (60s, 9 questions) - **DONE**
2. 🔄 **Never Have I Ever** - Needs timer added
3. 🔄 **Most Likely To** - Needs timer added
4. 🔄 **Finish the Sentence** - Needs timer added
5. 🔄 **Would You Rather** - Needs timer added
6. 🔄 **Truth or Dare** - Needs timer added
7. 🔄 **Are You Smarter** - Needs timer added

---

## 🛠️ HOW TO ADD TIMER TO EACH GAME

### **Step 1: Update HTML** (Add to `<head>`)
```html
<link rel="stylesheet" href="game-timer.css">
```

### **Step 2: Add Timer HTML** (After opening `<body>`)
```html
<!-- Game Timer -->
<div class="game-timer-container" id="gameTimerContainer">
    <div class="game-timer-display" id="gameTimerDisplay">60</div>
    <div class="game-timer-label">Seconds</div>
</div>

<!-- Game Score -->
<div class="game-score-container" id="gameScoreContainer">
    <div class="game-score-display" id="gameScoreDisplay">0/3</div>
    <div class="game-score-label">Answered</div>
</div>

<!-- Game Over Overlay -->
<div class="game-over-overlay" id="gameOverOverlay">
    <div class="game-over-content">
        <div class="game-over-title" id="gameOverTitle">🎉</div>
        <div class="game-over-score" id="gameOverScore">0/3</div>
        <div class="game-over-message" id="gameOverMessage">Nice try!</div>
        <div class="game-over-buttons">
            <button class="game-over-btn" id="gameOverPlayAgain">🎮 Play Again</button>
            <button class="game-over-btn" id="gameOverBack">← Back</button>
        </div>
    </div>
</div>
```

### **Step 3: Add Timer JS** (Before closing `</body>`)
```html
<script src="game-timer.js"></script>
```

### **Step 4: Initialize Timer** (In game's JS file)
```javascript
// At the top of the file
let gameTimer = null;

// When starting a game (after category selection)
function startGame(category) {
    currentCategory = category;
    showScreen('game');
    
    // Initialize and start timer
    gameTimer = initGameTimer(
        (won, score) => {
            console.log(won ? 'You won!' : 'You lost!', 'Score:', score);
        },
        (questions, timeLeft) => {
            console.log('Progress:', questions, 'Time:', timeLeft);
        }
    );
    gameTimer.start();
    
    loadQuestion(); // or loadStatement(), etc.
}

// When clicking "Next Question" button
nextQuestionBtn.addEventListener('click', () => {
    if (gameTimer) {
        gameTimer.addQuestion(); // Increment score
    }
    loadQuestion(); // Load next question
});

// When going back
backBtn.addEventListener('click', () => {
    if (gameTimer) {
        gameTimer.reset();
    }
    showScreen('home');
});
```

---

## 🎮 EXAMPLE: Never Have I Ever (COMPLETE IMPLEMENTATION)

I'll implement this fully for Never Have I Ever as a template, then you can replicate to other games.

---

## 📊 BENEFITS

✅ **Consistent Experience** across all games
✅ **Adds Pressure** - Makes games more exciting
✅ **Drinking Game Integration** - Perfect for parties
✅ **Visual Timer** - Players can see countdown
✅ **Score Tracking** - See progress (X/3)
✅ **Win/Lose Screens** - Clear outcomes
✅ **Replayable** - "Play Again" button

---

## 🎯 TIMER CONFIGURATION

You can easily adjust in `game-timer.js`:
- `this.timeLeft = 60;` - Change time limit
- `this.targetQuestions = 3;` - Change number of questions needed

---

## 🚀 TESTING CHECKLIST

For each game after implementation:
- [ ] Timer appears when game starts
- [ ] Timer counts down from 60
- [ ] Score updates when clicking "Next Question"
- [ ] Win screen shows when reaching 3 questions
- [ ] Lose screen shows when timer hits 0
- [ ] "Play Again" button works
- [ ] "Back" button resets timer

---

**Ready to implement? Let me do Never Have I Ever first as a complete example!**
