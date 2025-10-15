# Wild Nights - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

### 3. Set Up OpenAI (Optional - for AI moderation)
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add to `.env`: `OPENAI_API_KEY=sk-your-key-here`
4. Set `AI_MODERATION_ENABLED=true`

### 4. Set Up MongoDB (Optional - for submissions)
**Option A: Local MongoDB**
```bash
# Install MongoDB
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Use default: mongodb://localhost:27017/wildnights
```

**Option B: MongoDB Atlas (Free Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Add to `.env`: `MONGODB_URI=your-connection-string`

### 5. Start the Server
```bash
npm start
```

Visit: http://localhost:3001

---

## 🎮 Features

### ✅ Core Games (6)
- Truth or Dare
- Never Have I Ever
- Most Likely To
- Finish the Sentence
- Would You Rather
- Are You Smarter Than a 5th Grader

### ✅ Content
- **1,700+ questions** across all games
- **8 categories**: Normal, Couple, Party, Spicy, Extreme, Romantic, Deep, Funny
- **6 themed packs**: Holiday, Summer, Date Night, College, Girls Night, Guys Night

### ✅ User Submissions
- Submit custom questions
- AI moderation (if enabled)
- Admin approval queue
- Community voting

### ✅ Admin Panel
- Review submissions
- Approve/reject questions
- View analytics
- Manage content

---

## 🤖 AI Moderation

### How It Works
1. User submits question
2. AI checks for:
   - Appropriateness
   - Category match
   - Quality
   - Safety
3. If passes → Admin queue
4. Admin approves → Live!

### Configuration
```env
AI_MODERATION_ENABLED=true
AI_MODERATION_THRESHOLD=0.7  # 0-1, higher = stricter
```

### Cost
- ~$0.015 per submission
- 1000 submissions/month = ~$15

---

## 👥 User Submissions

### Access
- Go to any game
- Click "Submit Question" button
- Fill out form
- Submit!

### Rate Limiting
- 5 submissions per hour per IP
- Prevents spam
- Configurable in `.env`

---

## 🎛️ Admin Panel

### Access
1. Go to http://localhost:3001/admin.html
2. Enter admin password (from `.env`)
3. View pending submissions
4. Approve/reject with one click

### Features
- 📊 Submission queue
- ✅ Approve/reject
- 📈 Analytics
- 🗑️ Bulk actions
- 👥 Top contributors

---

## 📊 Database Schema

### Submissions Collection
```javascript
{
  _id: ObjectId,
  game: "truth-or-dare",
  category: "spicy",
  type: "truth",
  text: "Question text",
  submittedBy: "user@email.com",
  submittedAt: Date,
  status: "pending", // pending, approved, rejected
  aiModeration: {
    appropriate: true,
    score: 0.95,
    flags: [],
    checkedAt: Date
  },
  adminReview: {
    reviewedBy: "admin",
    reviewedAt: Date,
    notes: "Looks good"
  },
  votes: { up: 0, down: 0 }
}
```

---

## 🔒 Security

### Rate Limiting
- 5 submissions/hour per IP
- Prevents spam/abuse

### Admin Authentication
- Password-protected admin panel
- Change default password in `.env`

### Content Filtering
- AI pre-screening
- Admin approval required
- Multiple safety layers

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB
```bash
brew services start mongodb-community
```

### OpenAI API Error
```
Error: Invalid API key
```
**Solution:** Check your API key in `.env`

### Port Already in Use
```
Error: EADDRINUSE :::3001
```
**Solution:** Change port in `.env` or kill process
```bash
lsof -ti:3001 | xargs kill
```

---

## 📈 Scaling

### For High Traffic
1. **Use MongoDB Atlas** - Auto-scaling
2. **Add Redis** - For rate limiting
3. **Load Balancer** - Multiple servers
4. **CDN** - Static assets
5. **Caching** - Cache questions

### Cost Estimates
- **Low traffic** (< 1K users/month): $0-15/month
- **Medium traffic** (1K-10K users): $15-50/month
- **High traffic** (10K+ users): $50-200/month

---

## 🚀 Deployment

### Heroku
```bash
heroku create wildnights
heroku addons:create mongolab
heroku config:set OPENAI_API_KEY=your-key
git push heroku main
```

### Vercel
```bash
vercel
# Add environment variables in dashboard
```

### AWS/DigitalOcean
- Deploy as Node.js app
- Set environment variables
- Configure MongoDB
- Set up SSL

---

## 📞 Support

### Need Help?
- Check troubleshooting section
- Review error logs
- Contact: support@wildnights.com

### Contributing
- Submit questions via the app
- Report bugs on GitHub
- Suggest features

---

## 📄 License

MIT License - Feel free to use and modify!

---

**Enjoy Wild Nights! 🌙🎉**
