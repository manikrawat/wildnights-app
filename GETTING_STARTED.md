# 🚀 Getting Started - Truth or Dare Game

## Quick Start Guide

Your complete Truth or Dare application is ready to use!

---

## 📍 Access Your Game

### Main Game
```
http://localhost:3001
```
Play the game with friends, family, or your partner!

### Admin Panel
```
http://localhost:3001/admin.html
```
Manage all questions with full control!

---

## 🎮 How to Play

### Step 1: Choose a Category
- **😊 Normal** - Fun for everyone
- **💑 Couple** - Romantic questions
- **🎉 Party** - Wild party vibes
- **🔥 Spicy** - Hot and daring (18+)

### Step 2: Pick Truth or Dare
Click the button that appeals to you!

### Step 3: Complete the Challenge
Read and complete the question or dare.

### Step 4: Next Question
Click "Next Question" to continue playing.

### Step 5: Add Custom Questions
Click "+ Add" to submit your own questions anonymously.

---

## 🎛️ Admin Features

### Dashboard
- View total questions per category
- See breakdown of Truths vs Dares
- Monitor default vs custom questions

### Manage Questions
- **View** all questions by category
- **Edit** any question text
- **Delete** unwanted questions
- **Filter** by type and category

### Add Questions
- Create new questions
- Choose category and type
- Instant addition to game

---

## 📂 Project Structure

```
truth-or-dare-app/
├── server.js                 # Backend server
├── package.json             # Dependencies
├── README.md               # Main documentation
├── ADMIN_GUIDE.md          # Admin panel guide
├── CONTROL_FEATURES.md     # Question control features
├── UI_IMPROVEMENTS.md      # UI enhancement details
├── CUSTOMIZATION_GUIDE.md  # How to customize
├── GETTING_STARTED.md      # This file
└── public/
    ├── index.html          # Main game page
    ├── styles.css          # Game styling
    ├── app.js              # Game logic
    ├── admin.html          # Admin panel
    ├── admin-styles.css    # Admin styling
    └── admin.js            # Admin logic
```

---

## 🎨 What Makes This Special

### Beautiful UI ✨
- Animated background with floating particles
- Smooth 3D transforms and transitions
- Pulsing buttons and glowing effects
- Professional gradient designs
- Responsive on all devices

### Full Control 🎛️
- Edit any question
- Delete unwanted content
- Add new questions
- View statistics
- Filter and search

### Multiple Categories 🎯
- 4 distinct game modes
- 100+ pre-loaded questions
- Unlimited custom questions
- Anonymous submissions

### Modern Tech Stack 💻
- Node.js + Express backend
- Vanilla JavaScript frontend
- CSS3 animations
- RESTful API
- Mobile-responsive

---

## 🔧 Server Management

### Start Server
```bash
cd truth-or-dare-app
npm start
```

### Stop Server
Press `Ctrl + C` in the terminal

### Restart Server
```bash
# Stop first, then:
npm start
```

### Check Server Status
```bash
lsof -i :3001
```

---

## 📱 Device Compatibility

### Desktop
- ✅ Chrome, Firefox, Safari, Edge
- ✅ Full animations and effects
- ✅ Optimal experience

### Tablet
- ✅ iPad, Android tablets
- ✅ Touch-optimized
- ✅ Adaptive layout

### Mobile
- ✅ iPhone, Android phones
- ✅ Portrait and landscape
- ✅ Optimized performance

---

## 🎯 Use Cases

### 1. **Party Game**
- Select "Party" category
- Play with friends
- Add custom dares
- Have fun!

### 2. **Date Night**
- Choose "Couple" category
- Get to know each other
- Romantic questions
- Deepen connection

### 3. **Family Game Night**
- Use "Normal" category
- Safe for all ages
- Fun conversations
- Bonding time

### 4. **Adult Party**
- Try "Spicy" category
- 18+ content
- Bold questions
- Wild fun

---

## 💡 Pro Tips

### For Players
✅ Be honest with Truth questions  
✅ Complete Dare challenges fully  
✅ Add your own creative questions  
✅ Respect everyone's boundaries  
✅ Have fun and laugh together  

### For Admins
✅ Review custom questions regularly  
✅ Remove inappropriate content  
✅ Add themed questions for events  
✅ Balance difficulty levels  
✅ Keep variety in topics  

---

## 🎨 Customization

Want to personalize the game?

### Quick Changes
- **Colors**: Edit `public/styles.css`
- **Questions**: Use admin panel
- **Animations**: Adjust CSS timing
- **Text**: Edit HTML files

### Full Guide
See `CUSTOMIZATION_GUIDE.md` for detailed instructions.

---

## 📚 Documentation

### Available Guides
- **README.md** - Main documentation
- **ADMIN_GUIDE.md** - Admin panel usage
- **CONTROL_FEATURES.md** - Question management
- **UI_IMPROVEMENTS.md** - Visual enhancements
- **CUSTOMIZATION_GUIDE.md** - Personalization
- **GETTING_STARTED.md** - This guide

---

## 🐛 Troubleshooting

### Server Won't Start
```bash
# Check if port is in use
lsof -i :3001

# Kill existing process
kill -9 [PID]

# Start again
npm start
```

### Questions Not Loading
- Check server is running
- Verify browser console for errors
- Clear browser cache
- Try different browser

### Admin Panel Not Working
- Ensure server is running
- Check URL is correct
- Verify API endpoints
- Check browser console

### Animations Not Smooth
- Close other browser tabs
- Update browser to latest version
- Check system performance
- Disable some animations

---

## 🔒 Important Notes

### Data Persistence
⚠️ Questions are stored in **memory only**  
⚠️ Changes are **lost on server restart**  
⚠️ Back up important custom questions  

### Security
⚠️ Admin panel has **no authentication**  
⚠️ Anyone with URL can access it  
⚠️ Add password protection for production  

### Content
⚠️ Spicy category contains **adult content**  
⚠️ Intended for **18+ players only**  
⚠️ Review custom submissions regularly  

---

## 🎉 Features Summary

### Game Features
✅ 4 categories (Normal, Couple, Party, Spicy)  
✅ 100+ pre-loaded questions  
✅ Random question generation  
✅ Anonymous question submission  
✅ Beautiful, modern UI  
✅ Smooth animations  
✅ Mobile responsive  

### Admin Features
✅ Full question management  
✅ Edit any question  
✅ Delete questions  
✅ Add new questions  
✅ View statistics  
✅ Filter by category/type  
✅ Track custom submissions  

### Technical Features
✅ RESTful API  
✅ Express backend  
✅ Vanilla JavaScript  
✅ CSS3 animations  
✅ No database required  
✅ Easy to deploy  

---

## 🚀 Next Steps

### 1. **Play the Game**
Visit `http://localhost:3001` and start playing!

### 2. **Explore Admin Panel**
Check out `http://localhost:3001/admin.html`

### 3. **Customize**
Make it yours with `CUSTOMIZATION_GUIDE.md`

### 4. **Add Questions**
Use admin panel to add themed questions

### 5. **Share with Friends**
Invite others to play!

---

## 📞 Quick Reference

### URLs
- **Game**: http://localhost:3001
- **Admin**: http://localhost:3001/admin.html

### Commands
```bash
# Install dependencies
npm install

# Start server
npm start

# Check port
lsof -i :3001
```

### Files to Edit
- **Questions**: Use admin panel
- **Colors**: `public/styles.css`
- **Text**: `public/index.html`
- **Logic**: `public/app.js`

---

## 🎊 You're All Set!

Your Truth or Dare game is:
- ✅ **Running** on port 3001
- ✅ **Beautiful** with modern UI
- ✅ **Functional** with full features
- ✅ **Manageable** with admin panel
- ✅ **Customizable** to your needs
- ✅ **Ready** to play!

**Have fun and enjoy the game! 🎮🎉**

---

*Need help? Check the other documentation files or review the code comments.*
