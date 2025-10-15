# 🚀 QUICK START GUIDE - Wild Nights Multiplayer

## ✅ YOUR NEW SYSTEM IS READY!

I've built a **complete authentication and multiplayer system** for your app!

---

## 📦 WHAT'S NEW

### **10 New Files Created:**
1. `/models/User.js` - User database model
2. `/models/Room.js` - Room database model  
3. `/routes/auth.js` - Auth API endpoints
4. `/routes/rooms.js` - Room API endpoints
5. `/socket-handlers.js` - Real-time multiplayer
6. `/public/signup.html` - Sign up page
7. `/public/signin.html` - Sign in page
8. `/public/multiplayer-lobby.html` - Lobby & rooms
9. `/public/multiplayer-lobby-styles.css` - Styles
10. `/public/multiplayer-lobby.js` - Functionality

### **Modified Files:**
1. `/server.js` - Added auth & room routes
2. `/public/landing.html` - Added Sign In/Up buttons

---

## 🎯 FEATURES

✅ **Email/Password Authentication**
✅ **JWT Session Management**
✅ **18+ Age Verification**
✅ **User Profiles (username, avatar, age)**
✅ **Create Rooms (6-digit codes)**
✅ **Join Rooms**
✅ **Real-time Multiplayer (Socket.io)**
✅ **Host Controls (kick, start game)**
✅ **Waiting Lobby**
✅ **Live Chat**
✅ **Beautiful Responsive UI**

---

## 🏃 QUICK START

### **1. Start Server**
```bash
npm start
```

### **2. Test It**

Open in browser: `http://localhost:3001`

---

## 🎮 HOW TO USE

### **Option A: Play Solo (No Account)**
1. Visit `http://localhost:3001`
2. Click "Play Now"
3. Age verify
4. Choose game
5. Play!

### **Option B: Multiplayer (With Account)**

**Step 1: Sign Up**
- Go to `http://localhost:3001/signup.html`
- Create account (must be 18+)
- Redirected to lobby

**Step 2: Create Room**
- Click "Create Room"
- Choose game & settings
- Get 6-digit code (e.g., `123456`)
- Share with friends

**Step 3: Friends Join**
- Friends go to `http://localhost:3001/signin.html`
- Sign in or sign up
- Click "Join Room"
- Enter your code
- Join waiting room

**Step 4: Play Together**
- Wait for all players
- Players click "Ready"
- Host clicks "Start Game"
- Everyone plays together!

---

## 📱 NEW PAGES

### **Landing Page** (`/`)
- Now has "Sign In" and "Sign Up" buttons
- "Play Now" for guest play
- All features showcase

### **Sign Up** (`/signup.html`)
- Beautiful form
- Email + Password
- Age verification (18+)
- Username & avatar
- Google OAuth (UI ready)

### **Sign In** (`/signin.html`)
- Email + Password login
- Google OAuth (UI ready)
- Forgot password (coming soon)

### **Multiplayer Lobby** (`/multiplayer-lobby.html`)
- Create room
- Join room
- Play solo option
- User profile display

### **Waiting Room** (part of lobby)
- Show room code
- List all players
- Ready system
- Live chat
- Host controls
- Start game button

---

## 🔧 CONFIGURATION

### **MongoDB Required:**
Make sure MongoDB is running and connected.

Check your `.env` file:
```bash
MONGODB_URI=mongodb://localhost:27017/wild-nights
JWT_SECRET=your-secret-key-change-in-production
PORT=3001
```

---

## 🧪 TEST SCENARIOS

### **Test 1: Create Account**
```
1. Go to /signup.html
2. Fill form (age 18+)
3. Create account
✅ Should redirect to lobby
```

### **Test 2: Multiplayer Room**
```
1. Create room
2. Open incognito window
3. Sign up different account
4. Join with code
5. Both see each other
✅ Real-time sync working
```

### **Test 3: Start Game**
```
1. As host, click "Start Game"
2. All players redirect to game
✅ Multiplayer game starts
```

---

## 🎨 UI PREVIEW

**Navigation (Landing):**
```
🌙 Wild Nights    Features | Games | Privacy | Sign In | [Sign Up Free →] | [Play Now →]
```

**Multiplayer Lobby:**
```
🌙 Multiplayer Lobby                    😎 YourUsername

┌──────────────────┐  ┌──────────────────┐
│   🎮 CREATE      │  │   🚪 JOIN        │
│   Create Room    │  │   Join Room      │
│   Start new game │  │   Enter code     │
└──────────────────┘  └──────────────────┘

[🎯 Play Solo] [👤 Profile] [🚪 Logout]
```

**Waiting Room:**
```
Room Code: 1 2 3 4 5 6
Share this code!

Game: Truth or Dare | Category: Spicy | Players: 3/6

👤 Player1 (👑 Host)
👤 Player2 (✓ Ready)
👤 Player3

[Ready Button]  [Start Game] ← host only

Chat:
💬 System: Player2 joined
😎 Player1: Let's play!
```

---

## 🔐 SECURITY

✅ Passwords encrypted (bcrypt)
✅ JWT tokens (7-day expiry)
✅ Age verification required
✅ Protected API routes
✅ Socket authentication
✅ Input validation
✅ Rate limiting enabled

---

## 📊 DATABASE

**Users stored in MongoDB:**
- Username, email, password (hashed)
- Avatar, age, country
- Stats, last login

**Rooms stored in MongoDB:**
- 6-digit code
- Host, players list
- Game settings
- Status (waiting/playing/finished)

---

## 🚨 TROUBLESHOOTING

**Issue: Can't create account**
- Check MongoDB is running
- Check age is 18+
- Check username not taken

**Issue: Socket not connecting**
- Check server running on port 3001
- Check browser console for errors
- Clear browser cache

**Issue: Room code not working**
- Make sure room exists
- Check room not full
- Verify code is correct (6 digits)

---

## 🎯 NEXT STEPS

### **You Can Now:**
- ✅ Test authentication
- ✅ Create multiplayer rooms
- ✅ Invite friends to play
- ✅ Use real-time features

### **Optional Enhancements:**
- Add Google OAuth (get API key)
- Add profile page
- Add leaderboards
- Add friend system
- Add achievements

---

## 📖 FULL DOCUMENTATION

See `AUTH_MULTIPLAYER_COMPLETE.md` for:
- Complete API reference
- Socket.io events
- Database schemas
- Advanced configuration
- Customization options

---

## ✅ CHECKLIST

Before launching:
- [ ] MongoDB connected
- [ ] JWT_SECRET changed in .env
- [ ] Test signup flow
- [ ] Test room creation
- [ ] Test multiplayer sync
- [ ] Test on mobile
- [ ] Test host controls
- [ ] Test chat system

---

## 🎉 YOU'RE READY!

**Your app now has:**
- Full authentication system
- User accounts & profiles
- Multiplayer room system
- Real-time synchronization
- Beautiful responsive UI

**Start playing!** 🎮✨

```bash
npm start
# Then visit: http://localhost:3001
```

**Have fun with your friends!** 🌙🎊
