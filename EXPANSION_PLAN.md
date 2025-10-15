# Wild Nights - Major Expansion Plan

## Phase 1: Content Expansion (IMPLEMENTING NOW)

### New Categories Added:
1. **Extreme** 🔥🔥 - For the brave (18+)
2. **Romantic** 💖 - Sweet & loving
3. **Deep** 🧠 - Philosophical & meaningful
4. **Funny** 😂 - Comedy & humor

### Themed Packs:
1. **Holiday Pack** 🎄 - Christmas, Halloween, Valentine's
2. **Summer Vibes** ☀️ - Beach, vacation themes
3. **Date Night** 💑 - Perfect for couples
4. **College Party** 🎓 - University vibes
5. **Girls Night** 👯 - Female-focused
6. **Guys Night** 🍺 - Male-focused

### Content Numbers:
- **Truth or Dare:** 207 → **500+** questions
- **Never Have I Ever:** 200 → **400+** statements
- **Most Likely To:** 120 → **300+** questions
- **Finish the Sentence:** 80 → **200+** prompts
- **Would You Rather:** 80 → **200+** questions
- **Are You Smarter:** 40 → **100+** quiz questions

**Total: 727 → 1,700+ pieces!**

## Phase 2: User Submission System

### Features:
- ✅ Submit custom questions
- ✅ AI moderation (OpenAI GPT-4)
- ✅ Automatic filtering for:
  - Inappropriate content
  - Hate speech
  - Violence
  - Spam
- ✅ Admin approval queue
- ✅ Community voting
- ✅ Credit to submitters

### AI Moderation Checks:
1. **Appropriateness** - Is it suitable?
2. **Category Match** - Does it fit the category?
3. **Quality** - Is it well-written?
4. **Originality** - Not duplicate
5. **Safety** - No harmful content

## Phase 3: Admin Panel Enhancements

### New Admin Features:
- 📊 **Submission Queue** - Review pending questions
- ✅ **Approve/Reject** - One-click moderation
- 📈 **Analytics** - Most popular questions
- 🗑️ **Bulk Actions** - Approve/reject multiple
- 👥 **User Management** - Top contributors
- 📊 **Content Stats** - Questions per category

## Implementation Details:

### API Endpoints:
```
POST /api/submit-question - Submit new question
GET /api/pending-submissions - Get pending (admin)
POST /api/approve-submission/:id - Approve (admin)
POST /api/reject-submission/:id - Reject (admin)
GET /api/submission-stats - Get statistics
```

### Database Schema (MongoDB):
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
    reviewedBy: "admin@email.com",
    reviewedAt: Date,
    notes: "Looks good"
  },
  votes: { up: 0, down: 0 }
}
```

### Environment Variables Needed:
```
OPENAI_API_KEY=your_openai_key
MONGODB_URI=your_mongodb_connection
ADMIN_PASSWORD=secure_password
```

## Security Measures:

1. **Rate Limiting** - Max 5 submissions per hour per IP
2. **Email Verification** - Verify email before submitting
3. **Admin Authentication** - Secure admin panel
4. **Content Filtering** - Multiple layers
5. **Spam Detection** - AI-powered

## Timeline:

- ✅ **Day 1:** Add 500+ new questions (TODAY)
- ✅ **Day 1:** Add new categories & themes (TODAY)
- 📅 **Day 2:** Build submission form
- 📅 **Day 2:** Integrate OpenAI moderation
- 📅 **Day 3:** Build admin approval panel
- 📅 **Day 3:** Add MongoDB integration
- 📅 **Day 4:** Testing & refinement
- 📅 **Day 5:** Launch!

## Cost Estimates:

### OpenAI API:
- GPT-4: ~$0.03 per 1K tokens
- Average moderation: ~500 tokens
- Cost per submission: ~$0.015
- 1000 submissions/month: ~$15/month

### MongoDB:
- Free tier: 512MB (good for 10K+ submissions)
- Paid: $9/month for more storage

**Total Monthly Cost: ~$15-25**

## Next Steps:

1. ✅ Add massive content expansion
2. ✅ Implement new categories
3. ✅ Add themed packs
4. 🔄 Create submission form
5. 🔄 Integrate AI moderation
6. 🔄 Build admin panel
