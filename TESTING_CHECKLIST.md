# 🧪 Complete Testing Checklist

## **SERVER STATUS**
- [ ] Server starts without errors on http://localhost:3000
- [ ] MongoDB connection successful
- [ ] No console errors on startup

---

## **GAME 1: Truth or Dare** ✅

**URL**: http://localhost:3000/index.html

### Category Selection:
- [ ] Normal category button works
- [ ] Couple category button works
- [ ] Party category button works
- [ ] Spicy category button works
- [ ] Category title updates correctly

### Truth Testing:
- [ ] Click "Truth" card deck
- [ ] Card flips with animation
- [ ] Truth question displays
- [ ] Timer starts (30 seconds)
- [ ] Timer counts down correctly
- [ ] Upvote button works
- [ ] Downvote button works (auto-loads next)
- [ ] Reset button returns to deck

### Dare Testing:
- [ ] Click "Dare" card deck
- [ ] Card flips with animation
- [ ] Dare displays correctly
- [ ] All buttons work

### Settings:
- [ ] Settings button opens modal
- [ ] Timer toggle works
- [ ] Submit question button opens modal
- [ ] Close buttons work
- [ ] Custom question submission works

### Timer & Penalty:
- [ ] Timer enabled: counts down from 30s
- [ ] Timer reaches 0: shows shot penalty
- [ ] Shot penalty modal appears
- [ ] Can close penalty and continue

---

## **GAME 2: Never Have I Ever** ✅

**URL**: http://localhost:3000/never-have-i-ever.html

### Testing:
- [ ] All 4 categories load
- [ ] Card deck visible on game start
- [ ] Click deck → card flips
- [ ] Statement displays correctly
- [ ] Timer works (if enabled)
- [ ] Upvote/downvote buttons work
- [ ] Reset button works
- [ ] Next button loads new statement
- [ ] Settings modal works
- [ ] Custom statement submission works

### Check for bugs:
- [ ] No duplicate statements in a row
- [ ] No console errors
- [ ] Smooth animations

---

## **GAME 3: Most Likely To** ✅

**URL**: http://localhost:3000/most-likely-to.html

### Testing:
- [ ] All categories work
- [ ] Card deck flip animation
- [ ] Statement displays
- [ ] Timer functionality
- [ ] Vote buttons work
- [ ] Reset/Next buttons work
- [ ] Modals open/close
- [ ] Custom submission works

---

## **GAME 4: Finish the Sentence** ✅

**URL**: http://localhost:3000/finish-sentence.html

### Testing:
- [ ] Categories load
- [ ] Card deck interaction
- [ ] Sentence starters display
- [ ] Timer works
- [ ] Vote system works
- [ ] Custom sentence submission
- [ ] All animations smooth

---

## **GAME 5: Would You Rather** ✅

**URL**: http://localhost:3000/would-you-rather.html

### Testing:
- [ ] Categories work
- [ ] Card deck flip
- [ ] Both options display clearly
- [ ] Timer counts down
- [ ] Voting works
- [ ] Skip on downvote
- [ ] Custom question with both options

---

## **GAME 6: Are You Smarter?** ✅

**URL**: http://localhost:3000/are-you-smarter.html

### Testing:
- [ ] All 4 categories (Math, Science, History, Geography)
- [ ] Card deck draws question
- [ ] 4 answer buttons appear
- [ ] Click answer → shows correct/incorrect
- [ ] Correct answer: score increases
- [ ] Incorrect answer: shot penalty (if enabled)
- [ ] Timer timeout: shows correct answer
- [ ] Score display updates
- [ ] Next button works
- [ ] Reset button works
- [ ] Custom question with 4 answers works

---

## **GAME 7: JOKER Rapid-Fire** ✅

**URL**: http://localhost:3000/joker.html

### Testing:
- [ ] Home screen displays
- [ ] Click "START JOKER" button
- [ ] 60-second timer appears (top right)
- [ ] Score display appears (top left, 0/9)
- [ ] Card deck appears
- [ ] Click deck → first question loads
- [ ] Question from random game displays
- [ ] Question label shows game type
- [ ] Click "Answered - Next!" → loads new question
- [ ] Score increments (1/9, 2/9, etc.)
- [ ] 60s timer counts down continuously
- [ ] Timer goes red at <20 seconds
- [ ] Settings button opens modal
- [ ] Per-question timer toggle works (15s)
- [ ] Answer 9 questions → WIN screen
- [ ] Time runs out → DRINK screen
- [ ] Play Again button works
- [ ] Back to Menu works
- [ ] No duplicate questions in same session

---

## **GLOBAL FEATURES** 🌐

### Navigation:
- [ ] Games page lists all 7 games
- [ ] Back buttons work from each game
- [ ] No broken links

### Sounds (if enabled):
- [ ] Card flip sound
- [ ] Click sound
- [ ] Success sound
- [ ] Sounds toggle off/on

### Responsive Design:
- [ ] Works on desktop
- [ ] Works on tablet (resize browser)
- [ ] Works on mobile (resize to 375px width)

### Database:
- [ ] Questions load from MongoDB
- [ ] Vote submissions save
- [ ] Custom questions save
- [ ] No duplicate questions

---

## **COMMON BUGS TO CHECK** 🐛

### Critical Issues:
- [ ] Cards not flipping → check element IDs
- [ ] "Cannot read property" errors → check DOM elements exist
- [ ] Timer not starting → check game-enhancements.js loaded
- [ ] Questions not loading → check API endpoints
- [ ] Stuck on loading → check async/await errors

### Visual Issues:
- [ ] Cards overlapping
- [ ] Text overflow
- [ ] Buttons not clickable
- [ ] Modals not centered

### Logic Issues:
- [ ] Same question appears twice
- [ ] Vote doesn't register
- [ ] Timer doesn't stop on reset
- [ ] Score doesn't update

---

## **BROWSER TESTING** 🌐

Test in multiple browsers:
- [ ] Chrome (primary)
- [ ] Safari
- [ ] Firefox
- [ ] Mobile Safari (iPhone)
- [ ] Mobile Chrome (Android)

---

## **CONSOLE ERRORS** 🔍

Open browser DevTools (F12 or Cmd+Option+I):

### Check Console Tab:
- [ ] No red errors on page load
- [ ] No errors when clicking cards
- [ ] No errors in timer functions
- [ ] API calls return 200 status

### Check Network Tab:
- [ ] All CSS files load (200)
- [ ] All JS files load (200)
- [ ] API endpoints return data
- [ ] No 404 errors

---

## **PERFORMANCE** ⚡

- [ ] Cards flip smoothly (no lag)
- [ ] Questions load within 1 second
- [ ] No memory leaks (test by playing 50+ questions)
- [ ] Timer stays accurate

---

## **FINAL CHECKS** ✅

- [ ] All 7 games fully functional
- [ ] No console errors anywhere
- [ ] All animations smooth
- [ ] Timer works in all games
- [ ] Vote system works in all games
- [ ] Custom submissions work
- [ ] JOKER game completes full cycle (0/9 → 9/9)

---

## **ISSUES FOUND** 📝

Document any bugs here:

1. ___________________________________________
2. ___________________________________________
3. ___________________________________________

---

## **READY FOR NEXT STEP?** 🚀

Once ALL items are checked:
- [ ] All games tested
- [ ] All bugs fixed
- [ ] No console errors
- [ ] Ready to add monetization!

---

**Testing Time Estimate**: 30-45 minutes
**Priority**: Fix any critical bugs before proceeding to Step 2
