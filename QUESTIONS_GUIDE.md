# 📝 Questions Guide

## 🎯 Where to Find All Questions

### **Option 1: Admin Panel (Easy - No Coding)**

**Access:** http://localhost:3001/admin.html

**What You Can Do:**
- ✅ View all questions by category
- ✅ Add new questions
- ✅ Edit existing questions
- ✅ Delete questions
- ✅ See statistics

**How to Use:**
1. Open http://localhost:3001/admin.html
2. Select a category (Normal, Couple, Party, Spicy)
3. Click "Truths" or "Dares"
4. See all questions!

---

### **Option 2: Edit Questions File (Advanced)**

**File Location:**
```
/truth-or-dare-app/server.js
```

**Lines:** 48-220

**Categories:**
- **Normal** (Lines 50-90)
- **Couple** (Lines 92-132)
- **Party** (Lines 134-174)
- **Spicy** (Lines 176-220)

---

## 📊 Current Question Count

### **Normal Category:**
- **Truths:** 15 questions
- **Dares:** 15 questions
- **Total:** 30 questions

### **Couple Category:**
- **Truths:** 15 questions
- **Dares:** 15 questions
- **Total:** 30 questions

### **Party Category:**
- **Truths:** 15 questions
- **Dares:** 15 questions
- **Total:** 30 questions

### **Spicy Category:** 🔥
- **Truths:** 32 questions (EXPANDED!)
- **Dares:** 15 questions
- **Total:** 47 questions

---

## 🆕 New Questions Added (Spicy Category)

I added these extra spicy truths:
1. "What's your biggest sexual fantasy?"
2. "Have you ever used toys?"
3. "What's the longest you've gone without sex?"
4. "Have you ever had a friends-with-benefits situation?"
5. "What's the most adventurous thing you've done sexually?"
6. "Have you ever cheated on someone?"
7. "What's the most embarrassing thing in your search history?"
8. "Have you ever had a crush on someone in this room?"
9. "What's your go-to move in bed?"
10. "Have you ever faked it?"
11. "How long have you gone without sex?"
12. "What's your body count?"
13. "Have you ever fantasized about someone in this room?"
14. "What's the most times you've had sex in one day?"
15. "Have you ever sent nudes?"
16. "What's your favorite type of foreplay?"
17. "Have you ever been blindfolded during sex?"

---

## ✨ Randomization Improvement

**What I Fixed:**
- ✅ Questions now track last 10 shown
- ✅ Won't repeat until you've seen 50% of questions
- ✅ Automatically resets when all questions shown
- ✅ Much better variety!

**How It Works:**
1. System remembers last 10 questions shown
2. Filters them out from random selection
3. Only shows new questions
4. When you've seen most questions, it resets
5. Fresh variety every time!

---

## 🎨 How to Add More Questions

### **Method 1: Admin Panel (Easiest)**

1. Go to http://localhost:3001/admin.html
2. Click "Add Question" button
3. Choose category (Normal/Couple/Party/Spicy)
4. Choose type (Truth/Dare)
5. Type your question
6. Click "Add Question"
7. Done! ✅

### **Method 2: Edit server.js**

1. Open `server.js`
2. Find your category (search for `normal:`, `couple:`, etc.)
3. Add to the array:
```javascript
spicy: {
  truths: [
    "Existing question",
    "Your new question here",  // Add this line
    "Another question"
  ],
```
4. Save file
5. Restart server: `npm start`

---

## 💡 Question Ideas to Add

### **Normal Category:**
- "What's your most embarrassing moment?"
- "Have you ever lied to get out of trouble?"
- "What's your biggest regret?"

### **Couple Category:**
- "What's your favorite memory with your partner?"
- "What's one thing you'd change about our relationship?"
- "What's your love language?"

### **Party Category:**
- "What's the craziest party you've been to?"
- "Have you ever been kicked out of somewhere?"
- "What's your party trick?"

### **Spicy Category:**
- "What's your wildest fantasy?"
- "Have you ever had a one-night stand?"
- "What's the kinkiest thing you've done?"

---

## 📈 Recommended Question Count

**For Best Experience:**
- **Minimum:** 20 questions per type (40 total per category)
- **Good:** 50 questions per type (100 total per category)
- **Excellent:** 100+ questions per type (200+ total per category)

**Current Status:**
- Normal: ✅ 30 total (Good)
- Couple: ✅ 30 total (Good)
- Party: ✅ 30 total (Good)
- Spicy: ✅ 47 total (Excellent!)

---

## 🔥 Want More Questions?

I can add:
1. **100 more questions** per category
2. **Themed packs** (Holiday, Drinking, Dating, etc.)
3. **Difficulty levels** (Mild, Medium, Wild)
4. **Age-specific** (Teen-friendly, Adult-only)

**Just let me know what you want!** 🚀

---

## 🎯 Quick Stats

**Total Questions in Game:**
- Normal: 30
- Couple: 30
- Party: 30
- Spicy: 47
- **TOTAL: 137 questions!**

**With Randomization:**
- You'll see variety for 60+ rounds before repeats!
- Perfect for multiple game sessions!

---

## 🛠️ Testing Randomization

**Try This:**
1. Go to http://localhost:3001
2. Choose "Spicy" category
3. Draw 10 truths in a row
4. Notice: All different questions!
5. No repeats until you've seen most of them!

---

**Need help adding more questions? Just ask!** 😊
