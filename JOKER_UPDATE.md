# 🃏 JOKER MODE - UPDATED!

## ✅ CHANGES MADE

### **1. Only SPICY Questions** 🌶️

**Before:** Questions from all categories (normal, couple, party, spicy)
**Now:** ONLY spicy questions from all games!

**Updated in `/public/joker.js`:**
```javascript
// Changed from:
const questionTypes = [
    { endpoint: 'question', categories: ['normal', 'couple', 'party', 'spicy'], ... }
];

// To:
const questionTypes = [
    { endpoint: 'question', categories: ['spicy'], ... }
];
```

All game types now pull ONLY from the spicy category:
- Truth or Dare - Spicy
- Never Have I Ever - Spicy
- Most Likely To - Spicy
- Finish the Sentence - Spicy
- Would You Rather - Spicy

---

### **2. Optional 15-Second Per-Question Timer** ⏱️

**New Feature:** Toggle button in bottom-left corner

**When Enabled:**
- 15-second countdown per question
- Appears in top-right corner
- Turns red/shakes at 5 seconds
- Beeps at 5 seconds
- Auto-advances to next question at 0

**When Disabled:**
- No per-question timer
- Only the main 60-second game timer
- Manual advancement with "Next Question" button

---

## 🎮 HOW TO USE

### **Starting the Game:**
1. Click "🃏 JOKER" button
2. See toggle button in bottom-left: "⏱️ Timer: OFF"

### **Enable Per-Question Timer:**
1. Click the "⏱️ Timer: OFF" button
2. Button changes to "⏱️ Timer: ON" (purple gradient)
3. Per-question timer appears in top-right
4. Each question gets 15 seconds

### **Disable Per-Question Timer:**
1. Click the "⏱️ Timer: ON" button again
2. Button changes to "⏱️ Timer: OFF" (dark)
3. Per-question timer disappears
4. Use "Next Question" button manually

---

## 🎨 VISUAL DESIGN

### **Question Timer:**
- **Position:** Top-right corner (below main timer)
- **Color:** Purple gradient (normal)
- **Color:** Red gradient (when < 5 seconds)
- **Animation:** Gentle pulse
- **Urgent Animation:** Shake + red glow

### **Toggle Button:**
- **Position:** Bottom-left corner
- **State OFF:** Dark with white border
- **State ON:** Purple gradient with glow
- **Hover:** Lift effect with shadow

---

## 📊 GAME FLOW

### **With Timer ON:**
```
1. Question appears
2. 15-second timer starts (top-right)
3. Timer counts down: 15... 14... 13...
4. At 5 seconds: Turns red, shakes, beeps
5. At 0 seconds: Auto-advances to next question
6. Repeat until 9 questions or 60 seconds
```

### **With Timer OFF:**
```
1. Question appears
2. No per-question timer
3. Player reads and thinks
4. Click "Next Question" when ready
5. Repeat until 9 questions or 60 seconds
```

---

## 🔥 EXAMPLE GAMEPLAY

### **Scenario 1: Timer ON (Hard Mode)**
- Player has 60 seconds total
- Each question has 15 seconds max
- Must think fast!
- Auto-skip if time runs out
- More intense, more pressure

### **Scenario 2: Timer OFF (Normal Mode)**
- Player has 60 seconds total
- No rush per question
- Can take time to think
- Manual advancement
- More strategic, less pressure

---

## 🌶️ SPICY QUESTIONS ONLY

Now every question in JOKER mode is SPICY! Examples:

**Truth or Dare - Spicy:**
- "What's the riskiest place you've ever had sex?"
- "Dare: Send a sexy text to your crush right now"

**Never Have I Ever - Spicy:**
- "Never have I ever had a threesome"
- "Never have I ever had sex in public"

**Most Likely To - Spicy:**
- "Most likely to join the mile high club"
- "Most likely to have a secret sugar daddy/mama"

**And more spicy questions from all games!**

---

## 🎯 UI ELEMENTS ADDED

### **HTML Elements:**
```html
<!-- Per-Question Timer (Top-Right) -->
<div id="questionTimer" class="question-timer">15</div>

<!-- Toggle Button (Bottom-Left) -->
<button id="timerToggleBtn" class="timer-toggle-btn">
    ⏱️ Timer: OFF
</button>
```

### **JavaScript Functions:**
- `startQuestionTimer()` - Starts 15-sec countdown
- `stopQuestionTimer()` - Stops countdown
- `updateQuestionTimerDisplay()` - Updates display
- `toggleQuestionTimer()` - Toggles feature on/off

---

## 📱 RESPONSIVE DESIGN

Works on all screen sizes:
- Desktop: Full-size timers and buttons
- Tablet: Adjusted sizes
- Mobile: Optimized layout

---

## 🎉 RESULT

### **Before:**
- Mixed questions (all categories)
- Only main 60-second timer
- Same difficulty throughout

### **After:**
- 🌶️ **100% SPICY QUESTIONS**
- ⏱️ **Optional 15-second per-question timer**
- 🎮 **Two difficulty modes**
- 🎨 **Beautiful UI with animations**
- 🔊 **Sound effects**
- 💥 **Visual urgency indicators**

---

## 🚀 TO TEST

1. **Start server:**
   ```bash
   npm start
   ```

2. **Open JOKER:**
   ```
   http://localhost:3001/joker.html
   ```

3. **Click "🃏 JOKER" to start**

4. **Try both modes:**
   - **Timer OFF:** Take your time
   - **Timer ON:** Feel the pressure!

---

## 🎊 FEATURES

✅ Only spicy questions
✅ 15-second per-question timer (optional)
✅ Toggle button for timer
✅ Visual urgency (red + shake)
✅ Audio beep at 5 seconds
✅ Auto-advance when time's up
✅ Smooth animations
✅ Beautiful UI
✅ Two difficulty modes
✅ Fully responsive

---

## 💡 PRO TIP

**For Maximum Intensity:**
1. Turn timer ON
2. Play with friends
3. Everyone has to answer within 15 seconds
4. Failed to answer = DRINK!

**For Chill Mode:**
1. Keep timer OFF
2. Take time to think
3. Discuss answers
4. More conversation, less pressure

---

**JOKER MODE IS NOW EXTRA SPICY! 🌶️🔥**
