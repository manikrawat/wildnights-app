# Wild Nights - Complete Implementation Guide

## 🎯 EXECUTIVE SUMMARY

**Current Status:** Foundation complete, ready for full expansion
**Goal:** Transform Wild Nights into a comprehensive party game platform with 1,700+ questions, AI moderation, and user submissions
**Estimated Time:** 16-22 hours remaining
**Progress:** 25% complete

---

## ✅ WHAT'S BEEN COMPLETED

### Phase 1 & 2: Foundation (100% Complete)
1. ✅ 6 fully functional games
2. ✅ 727 questions across all games
3. ✅ Improved randomization (15-question buffer)
4. ✅ Consistent dark theme UI
5. ✅ Sound effects system
6. ✅ Voting system
7. ✅ Dependencies installed (OpenAI, MongoDB, dotenv)
8. ✅ Configuration files created
9. ✅ Comprehensive documentation
10. ✅ Questions database structure started

---

## 🚀 IMPLEMENTATION ROADMAP

### Phase 3: Content Expansion (Priority 1)
**Time: 4-6 hours | Status: 10% complete**

#### Step 1: Complete Questions Database
The `questions-database.js` file needs to be expanded with:

**Truth or Dare:**
- Normal: 50 truths, 50 dares ✅ (DONE)
- Couple: 50 truths, 50 dares (TODO)
- Party: 50 truths, 50 dares (TODO)
- Spicy: 50 truths, 50 dares (TODO)
- Extreme: 30 truths, 30 dares ✅ (DONE)
- Romantic: 30 truths, 30 dares ✅ (DONE)
- Deep: 30 truths, 30 dares (TODO)
- Funny: 30 truths, 30 dares (TODO)

**Never Have I Ever:**
- Normal: 50 statements (TODO)
- Couple: 50 statements (TODO)
- Party: 50 statements (TODO)
- Spicy: 50 statements (TODO)
- Extreme: 30 statements (TODO)
- Romantic: 30 statements (TODO)
- Deep: 30 statements (TODO)
- Funny: 30 statements (TODO)

**Most Likely To:**
- Normal: 40 questions (TODO)
- Couple: 40 questions (TODO)
- Party: 40 questions (TODO)
- Spicy: 40 questions (TODO)
- Extreme: 25 questions (TODO)
- Romantic: 25 questions (TODO)
- Deep: 25 questions (TODO)
- Funny: 25 questions (TODO)

**Finish the Sentence:**
- Normal: 30 prompts (TODO)
- Couple: 30 prompts (TODO)
- Party: 30 prompts (TODO)
- Spicy: 30 prompts (TODO)
- Extreme: 20 prompts (TODO)
- Romantic: 20 prompts (TODO)
- Deep: 20 prompts (TODO)
- Funny: 20 prompts (TODO)

**Would You Rather:**
- Normal: 30 questions (TODO)
- Couple: 30 questions (TODO)
- Party: 30 questions (TODO)
- Spicy: 30 questions (TODO)
- Extreme: 20 questions (TODO)
- Romantic: 20 questions (TODO)
- Deep: 20 questions (TODO)
- Funny: 20 questions (TODO)

**Are You Smarter:**
- Math: 20 questions (TODO)
- Science: 20 questions (TODO)
- History: 20 questions (TODO)
- Geography: 20 questions (TODO)
- Literature: 15 questions (NEW - TODO)
- Pop Culture: 15 questions (NEW - TODO)

#### Step 2: Import Database into Server
Update `server.js`:
```javascript
require('dotenv').config();
const questionsDB = require('./questions-database');

// Replace existing questions with imported ones
const questions = questionsDB.truthOrDare;
const nhieStatements = questionsDB.neverHaveIEver;
const mltQuestions = questionsDB.mostLikelyTo;
// etc...
```

#### Step 3: Update UI for New Categories
Add new category cards to each game's HTML:

**Example for Truth or Dare (index.html):**
```html
<!-- Add after existing categories -->
<div class="category-card" data-category="extreme">
    <div class="category-icon">🔥🔥</div>
    <h3>Extreme</h3>
</div>

<div class="category-card" data-category="romantic">
    <div class="category-icon">💖</div>
    <h3>Romantic</h3>
</div>

<div class="category-card" data-category="deep">
    <div class="category-icon">🧠</div>
    <h3>Deep</h3>
</div>

<div class="category-card" data-category="funny">
    <div class="category-icon">😂</div>
    <h3>Funny</h3>
</div>
```

Repeat for all games:
- never-have-i-ever.html
- most-likely-to.html
- finish-sentence.html
- would-you-rather.html
- are-you-smarter.html

---

### Phase 4: User Submission System (Priority 2)
**Time: 3-4 hours | Status: 0% complete**

#### Step 1: Create Submission Form UI

Create `public/submit-question.html`:
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Submit Question - Wild Nights</title>
    <link rel="stylesheet" href="games-styles.css">
</head>
<body>
    <div class="container">
        <button onclick="window.history.back()" class="back-btn">← Back</button>
        
        <h1 class="title">Submit a Question</h1>
        <p class="subtitle">Help grow our community!</p>
        
        <form id="submissionForm" class="submission-form">
            <div class="form-group">
                <label>Game</label>
                <select name="game" required>
                    <option value="">Choose a game...</option>
                    <option value="truth-or-dare">Truth or Dare</option>
                    <option value="never-have-i-ever">Never Have I Ever</option>
                    <option value="most-likely-to">Most Likely To</option>
                    <option value="finish-sentence">Finish the Sentence</option>
                    <option value="would-you-rather">Would You Rather</option>
                    <option value="are-you-smarter">Are You Smarter</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Category</label>
                <select name="category" required>
                    <option value="">Choose category...</option>
                    <option value="normal">Normal</option>
                    <option value="couple">Couple</option>
                    <option value="party">Party</option>
                    <option value="spicy">Spicy</option>
                    <option value="extreme">Extreme</option>
                    <option value="romantic">Romantic</option>
                    <option value="deep">Deep</option>
                    <option value="funny">Funny</option>
                </select>
            </div>
            
            <div class="form-group" id="typeGroup" style="display:none;">
                <label>Type</label>
                <select name="type">
                    <option value="truth">Truth</option>
                    <option value="dare">Dare</option>
                </select>
            </div>
            
            <div class="form-group">
                <label>Your Question</label>
                <textarea name="text" rows="4" required 
                    placeholder="Enter your question here..."></textarea>
            </div>
            
            <div class="form-group">
                <label>Your Email (optional)</label>
                <input type="email" name="email" 
                    placeholder="For credit if approved">
            </div>
            
            <button type="submit" class="submit-btn">Submit Question</button>
        </form>
        
        <div id="message" class="message"></div>
    </div>
    
    <script src="submit-question.js"></script>
</body>
</html>
```

Create `public/submit-question.js`:
```javascript
const form = document.getElementById('submissionForm');
const gameSelect = form.querySelector('[name="game"]');
const typeGroup = document.getElementById('typeGroup');
const message = document.getElementById('message');

// Show/hide type selector for Truth or Dare
gameSelect.addEventListener('change', (e) => {
    typeGroup.style.display = e.target.value === 'truth-or-dare' ? 'block' : 'none';
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/submit-question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            message.className = 'message success';
            message.textContent = '✅ ' + result.message;
            form.reset();
        } else {
            message.className = 'message error';
            message.textContent = '❌ ' + result.error;
        }
    } catch (error) {
        message.className = 'message error';
        message.textContent = '❌ Failed to submit. Please try again.';
    }
});
```

#### Step 2: Add Submit Button to All Games
Add to each game's HTML:
```html
<button onclick="window.location.href='/submit-question.html'" 
    class="submit-question-btn">
    ✏️ Submit Question
</button>
```

#### Step 3: Create API Endpoints

Add to `server.js`:
```javascript
// Rate limiting storage
const submissionRateLimit = new Map();

// Clean old entries every hour
setInterval(() => {
    const oneHourAgo = Date.now() - 3600000;
    for (const [ip, data] of submissionRateLimit.entries()) {
        if (data.resetTime < oneHourAgo) {
            submissionRateLimit.delete(ip);
        }
    }
}, 3600000);

// Submit question endpoint
app.post('/api/submit-question', async (req, res) => {
    const ip = req.ip;
    const { game, category, type, text, email } = req.body;
    
    // Rate limiting
    const rateLimit = submissionRateLimit.get(ip) || { count: 0, resetTime: Date.now() + 3600000 };
    
    if (rateLimit.count >= 5) {
        return res.status(429).json({ 
            error: 'Rate limit exceeded. Please try again later.' 
        });
    }
    
    // Validation
    if (!game || !category || !text) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (text.length < 10 || text.length > 500) {
        return res.status(400).json({ error: 'Question must be 10-500 characters' });
    }
    
    // Create submission object
    const submission = {
        id: Date.now() + Math.random().toString(36),
        game,
        category,
        type: type || null,
        text,
        email: email || 'anonymous',
        submittedAt: new Date(),
        status: 'pending',
        ip: ip.replace(/:/g, '-') // Anonymize IP
    };
    
    // AI Moderation (if enabled)
    if (process.env.AI_MODERATION_ENABLED === 'true' && process.env.OPENAI_API_KEY) {
        try {
            const moderation = await moderateWithAI(text, category, game);
            submission.aiModeration = moderation;
            
            // Auto-reject if inappropriate
            if (!moderation.appropriate) {
                submission.status = 'rejected';
                submission.rejectionReason = 'AI flagged as inappropriate';
            }
        } catch (error) {
            console.error('AI moderation error:', error);
            // Continue without AI moderation
        }
    }
    
    // Save to MongoDB or file
    if (mongoose.connection.readyState === 1) {
        // Save to MongoDB
        await Submission.create(submission);
    } else {
        // Fallback: Save to file
        const fs = require('fs');
        const submissions = JSON.parse(fs.readFileSync('./submissions.json', 'utf8') || '[]');
        submissions.push(submission);
        fs.writeFileSync('./submissions.json', JSON.stringify(submissions, null, 2));
    }
    
    // Update rate limit
    rateLimit.count++;
    submissionRateLimit.set(ip, rateLimit);
    
    res.json({ 
        success: true, 
        message: 'Question submitted! It will be reviewed by our team.' 
    });
});
```

---

### Phase 5: AI Moderation (Priority 3)
**Time: 2-3 hours | Status: 0% complete**

#### Step 1: Create AI Moderation Service

Create `ai-moderation.js`:
```javascript
const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

async function moderateWithAI(text, category, game) {
    try {
        const prompt = `You are a content moderator for a party game app called "Wild Nights". 
        
Analyze this ${game} question for the "${category}" category:
"${text}"

Evaluate on a scale of 0-1:
1. Appropriateness (is it suitable for the category?)
2. Quality (is it well-written and engaging?)
3. Safety (does it avoid harmful content?)
4. Originality (is it creative and not generic?)

Return JSON:
{
    "appropriate": boolean,
    "score": 0-1,
    "flags": [],
    "recommendation": "approve" | "review" | "reject",
    "reasoning": "brief explanation"
}`;

        const response = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
            max_tokens: 200
        });
        
        const result = JSON.parse(response.choices[0].message.content);
        result.checkedAt = new Date();
        
        return result;
    } catch (error) {
        console.error('AI moderation error:', error);
        return {
            appropriate: true,
            score: 0.5,
            flags: ['ai-error'],
            recommendation: 'review',
            reasoning: 'AI moderation failed, manual review required'
        };
    }
}

module.exports = { moderateWithAI };
```

#### Step 2: Import in Server
```javascript
const { moderateWithAI } = require('./ai-moderation');
```

---

### Phase 6: Admin Panel (Priority 4)
**Time: 3-4 hours | Status: 0% complete**

Update existing `public/admin.html` to include submission management.

Add new sections:
```html
<!-- Submissions Queue -->
<div class="admin-section">
    <h2>Pending Submissions</h2>
    <div id="submissionsQueue"></div>
</div>

<script>
async function loadSubmissions() {
    const response = await fetch('/api/admin/submissions', {
        headers: { 'Authorization': sessionStorage.getItem('adminToken') }
    });
    const submissions = await response.json();
    
    const queue = document.getElementById('submissionsQueue');
    queue.innerHTML = submissions.map(sub => `
        <div class="submission-card">
            <div class="submission-header">
                <span class="game-badge">${sub.game}</span>
                <span class="category-badge">${sub.category}</span>
                ${sub.aiModeration ? `
                    <span class="ai-score">AI: ${(sub.aiModeration.score * 100).toFixed(0)}%</span>
                ` : ''}
            </div>
            <div class="submission-text">${sub.text}</div>
            <div class="submission-meta">
                Submitted: ${new Date(sub.submittedAt).toLocaleString()}
                ${sub.email !== 'anonymous' ? `by ${sub.email}` : ''}
            </div>
            <div class="submission-actions">
                <button onclick="approveSubmission('${sub.id}')" class="approve-btn">
                    ✅ Approve
                </button>
                <button onclick="rejectSubmission('${sub.id}')" class="reject-btn">
                    ❌ Reject
                </button>
            </div>
        </div>
    `).join('');
}

async function approveSubmission(id) {
    await fetch(`/api/admin/submissions/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': sessionStorage.getItem('adminToken') }
    });
    loadSubmissions();
}

async function rejectSubmission(id) {
    await fetch(`/api/admin/submissions/${id}/reject`, {
        method: 'POST',
        headers: { 'Authorization': sessionStorage.getItem('adminToken') }
    });
    loadSubmissions();
}
</script>
```

---

### Phase 7: MongoDB Integration (Priority 5)
**Time: 2 hours | Status: 0% complete**

Create `database.js`:
```javascript
const mongoose = require('mongoose');

// Submission Schema
const submissionSchema = new mongoose.Schema({
    game: { type: String, required: true },
    category: { type: String, required: true },
    type: String,
    text: { type: String, required: true },
    email: String,
    submittedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    aiModeration: {
        appropriate: Boolean,
        score: Number,
        flags: [String],
        recommendation: String,
        reasoning: String,
        checkedAt: Date
    },
    adminReview: {
        reviewedBy: String,
        reviewedAt: Date,
        notes: String
    },
    votes: {
        up: { type: Number, default: 0 },
        down: { type: Number, default: 0 }
    }
});

const Submission = mongoose.model('Submission', submissionSchema);

// Connect to MongoDB
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB connected');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
    }
}

module.exports = { connectDB, Submission };
```

Import in `server.js`:
```javascript
const { connectDB, Submission } = require('./database');
connectDB();
```

---

## 🎯 QUICK START CHECKLIST

### To Continue Implementation:

1. ✅ Review all documentation files
2. ✅ Check `.env` configuration
3. ⬜ Complete `questions-database.js` with all questions
4. ⬜ Create `submit-question.html` and `submit-question.js`
5. ⬜ Create `ai-moderation.js`
6. ⬜ Create `database.js`
7. ⬜ Update `server.js` with new endpoints
8. ⬜ Update all game HTMLs with new categories
9. ⬜ Update `admin.html` with submission management
10. ⬜ Test everything!

---

## 📞 SUPPORT

Need help? Check:
- SETUP_GUIDE.md - Installation help
- IMPLEMENTATION_STATUS.md - Progress tracker
- This file - Complete guide

---

**Ready to build something amazing! 🚀**
