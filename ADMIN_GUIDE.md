# 🎮 Truth or Dare - Admin Panel Guide

## 🚀 Quick Access

**Game:** http://localhost:3001  
**Admin Panel:** http://localhost:3001/admin.html

---

## 📊 Admin Features

### 1. **Dashboard**
View statistics for all categories:
- Total questions per category
- Breakdown of Truths vs Dares
- Default vs Custom questions count

### 2. **Manage Questions**
Full control over your question database:
- **View** all questions by category and type
- **Edit** any question (default or custom)
- **Delete** questions you don't want
- **Filter** by category (Normal, Couple, Party, Spicy) and type (Truth, Dare)

### 3. **Add Questions**
Create new questions easily:
- Select category
- Choose Truth or Dare
- Enter your question
- Instantly added to the game

---

## 🎯 How to Use the Admin Panel

### Viewing Questions
1. Go to **Manage Questions** section
2. Select a **Category** (Normal, Couple, Party, or Spicy)
3. Select a **Type** (Truths or Dares)
4. Click **Load Questions**
5. All questions will appear with their source (default/custom)

### Editing a Question
1. Load questions using the steps above
2. Click the **✏️ Edit** button on any question
3. Modify the text in the modal
4. Click **Save Changes**
5. The question is updated immediately

### Deleting a Question
1. Load questions using the steps above
2. Click the **🗑️ Delete** button on any question
3. Confirm the deletion
4. The question is removed permanently

### Adding a New Question
1. Go to **Add Question** section
2. Select **Category** and **Type**
3. Enter your question text
4. Click **Add Question**
5. The question is added to the default pool

---

## 💡 Tips & Best Practices

### Question Writing Tips
- **Be Clear:** Make questions easy to understand
- **Be Specific:** Avoid vague or confusing wording
- **Match the Category:** Ensure questions fit the category's theme
- **Consider Your Audience:** Adjust intensity based on category

### Category Guidelines

**😊 Normal**
- Family-friendly content
- Fun and lighthearted
- Suitable for all ages

**💑 Couple**
- Romantic and intimate
- Relationship-focused
- Sweet and meaningful

**🎉 Party**
- Wild and energetic
- Social and interactive
- Party atmosphere

**🔥 Spicy (18+)**
- Adult content only
- Sexual themes
- Bold and daring

---

## 🔧 Advanced Controls

### Bulk Management
- Edit multiple questions by category
- Review all custom submissions
- Clean up unwanted questions

### Quality Control
- Review user-submitted questions
- Edit inappropriate content
- Maintain question quality

### Content Curation
- Balance question difficulty
- Ensure variety in topics
- Remove duplicates

---

## 📝 Question Statistics

The dashboard shows:
- **Default Questions:** Pre-loaded questions
- **Custom Questions:** User-submitted questions
- **Total Count:** Combined total per category

Example: `15 (10+5)` means:
- 15 total questions
- 10 default questions
- 5 custom questions

---

## 🔒 Important Notes

### Data Persistence
- Questions are stored **in memory**
- Changes are **lost when server restarts**
- For permanent storage, consider adding a database

### Backup Recommendations
1. Export questions regularly
2. Keep a backup of `server.js`
3. Document custom questions externally

### Security
- Admin panel has **no authentication** by default
- Anyone with the URL can access it
- Consider adding password protection for production

---

## 🎨 Customization Ideas

### Add More Categories
1. Edit `server.js` - add to `questions` object
2. Edit `server.js` - add to `customQuestions` object
3. Update admin dropdowns in `admin.html`

### Change Question Limits
- No limits currently set
- Add validation in API endpoints if needed

### Add Search Functionality
- Filter questions by keyword
- Search across all categories
- Find specific questions quickly

---

## 🐛 Troubleshooting

### Questions Not Loading
- Check if server is running on port 3001
- Verify category and type are selected
- Check browser console for errors

### Edit Not Saving
- Ensure question text is not empty
- Check server is responding
- Verify question ID is valid

### Delete Not Working
- Confirm deletion in the prompt
- Check if question exists
- Verify server connection

---

## 📞 Quick Reference

### API Endpoints
```
GET  /api/admin/stats                      - Get statistics
GET  /api/admin/questions/:category/:type  - Get all questions
POST /api/admin/question                   - Add new question
PUT  /api/admin/question                   - Update question
DELETE /api/admin/question/:id/:cat/:type  - Delete question
```

### Keyboard Shortcuts
- **Esc** - Close modals
- **Enter** - Submit forms (when focused)

---

## 🎉 You're All Set!

You now have **complete control** over your Truth or Dare questions. Manage, edit, and curate your perfect game experience!

**Happy Gaming! 🎮**
