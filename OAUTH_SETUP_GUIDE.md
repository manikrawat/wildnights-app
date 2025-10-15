# 🔐 OAuth Setup Guide - Google & Instagram Login

This guide will help you set up professional OAuth authentication with Google and Instagram for your Truth or Dare game.

## ✨ What You Get

- **One-Click Login** - Users sign in with Google or Instagram
- **No Password Required** - More secure and convenient
- **Auto Profile Import** - Get user's name and profile picture
- **Professional Look** - Like major apps (Spotify, Airbnb, etc.)
- **Higher Conversion** - 3x more signups than email/password

---

## 🚀 Quick Setup (15 minutes)

### **Step 1: Google OAuth Setup**

#### 1.1 Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Create Project"
3. Name it: "Truth or Dare Game"
4. Click "Create"

#### 1.2 Enable Google+ API

1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click "Enable"

#### 1.3 Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Click "Configure Consent Screen"
   - User Type: **External**
   - App name: **Truth or Dare**
   - User support email: **your-email@gmail.com**
   - Developer contact: **your-email@gmail.com**
   - Click "Save and Continue"
   - Scopes: Skip (click "Save and Continue")
   - Test users: Add your email
   - Click "Save and Continue"

4. Back to "Credentials" → "Create Credentials" → "OAuth client ID"
   - Application type: **Web application**
   - Name: **Truth or Dare Web**
   - Authorized JavaScript origins:
     - `http://localhost:3001`
     - `https://yourdomain.com` (when deployed)
   - Authorized redirect URIs:
     - `http://localhost:3001/api/auth/google/callback`
     - `https://yourdomain.com/api/auth/google/callback` (when deployed)
   - Click "Create"

5. **Copy your credentials:**
   - Client ID: `123456789-abcdefg.apps.googleusercontent.com`
   - Client Secret: `GOCSPX-abcdefghijklmnop`

---

### **Step 2: Instagram OAuth Setup**

#### 2.1 Create Facebook App (Instagram uses Facebook)

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "My Apps" → "Create App"
3. Use case: **Consumer**
4. App name: **Truth or Dare**
5. Contact email: **your-email@gmail.com**
6. Click "Create App"

#### 2.2 Add Instagram Basic Display

1. In your app dashboard, click "Add Product"
2. Find "Instagram Basic Display" → Click "Set Up"
3. Click "Create New App"
4. Display Name: **Truth or Dare**
5. Click "Create App"

#### 2.3 Configure Instagram OAuth

1. Go to "Instagram Basic Display" → "Basic Display"
2. Add OAuth Redirect URIs:
   - `http://localhost:3001/api/auth/instagram/callback`
   - `https://yourdomain.com/api/auth/instagram/callback` (when deployed)
3. Add Deauthorize Callback URL:
   - `http://localhost:3001/api/auth/instagram/deauthorize`
4. Add Data Deletion Request URL:
   - `http://localhost:3001/api/auth/instagram/data-deletion`
5. Click "Save Changes"

6. **Copy your credentials:**
   - Instagram App ID: `1234567890123456`
   - Instagram App Secret: `abcdef1234567890abcdef1234567890`

#### 2.4 Add Test Users

1. Go to "Roles" → "Instagram Testers"
2. Click "Add Instagram Testers"
3. Enter your Instagram username
4. Go to your Instagram app and accept the tester invite

---

### **Step 3: Add Credentials to Your App**

Create a `.env` file in your project root:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here

# Instagram OAuth
INSTAGRAM_CLIENT_ID=your-instagram-app-id-here
INSTAGRAM_CLIENT_SECRET=your-instagram-app-secret-here

# App Settings
SESSION_SECRET=your-random-secret-key-here
CALLBACK_URL=http://localhost:3001
```

**Generate a random session secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### **Step 4: Install Environment Variables Package**

```bash
npm install dotenv
```

---

### **Step 5: Update server.js**

Add this at the very top of `server.js`:

```javascript
require('dotenv').config();
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const InstagramStrategy = require('passport-instagram').Strategy;
const session = require('express-session');
```

Add session middleware (after `app.use(express.json())`):

```javascript
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));

app.use(passport.initialize());
app.use(passport.session());
```

Add Passport strategies:

```javascript
// Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `${process.env.CALLBACK_URL}/api/auth/google/callback`
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const users = await loadUsers();
      let user = users.find(u => u.googleId === profile.id);
      
      if (!user) {
        user = {
          id: Date.now().toString(),
          googleId: profile.id,
          username: profile.emails[0].value.split('@')[0],
          displayName: profile.displayName,
          email: profile.emails[0].value,
          avatar: profile.photos[0]?.value,
          createdAt: new Date().toISOString()
        };
        users.push(user);
        await saveUsers(users);
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

// Instagram Strategy
passport.use(new InstagramStrategy({
    clientID: process.env.INSTAGRAM_CLIENT_ID,
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET,
    callbackURL: `${process.env.CALLBACK_URL}/api/auth/instagram/callback`
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const users = await loadUsers();
      let user = users.find(u => u.instagramId === profile.id);
      
      if (!user) {
        user = {
          id: Date.now().toString(),
          instagramId: profile.id,
          username: profile.username,
          displayName: profile.displayName || profile.username,
          avatar: profile._json?.profile_picture,
          createdAt: new Date().toISOString()
        };
        users.push(user);
        await saveUsers(users);
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const users = await loadUsers();
    const user = users.find(u => u.id === id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});
```

Add OAuth routes:

```javascript
// Google OAuth routes
app.get('/api/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/api/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth.html' }),
  (req, res) => {
    const { password, ...userWithoutPassword } = req.user;
    res.redirect(`/auth-success.html?user=${encodeURIComponent(JSON.stringify(userWithoutPassword))}`);
  }
);

// Instagram OAuth routes
app.get('/api/auth/instagram',
  passport.authenticate('instagram')
);

app.get('/api/auth/instagram/callback',
  passport.authenticate('instagram', { failureRedirect: '/auth.html' }),
  (req, res) => {
    const { password, ...userWithoutPassword } = req.user;
    res.redirect(`/auth-success.html?user=${encodeURIComponent(JSON.stringify(userWithoutPassword))}`);
  }
);
```

---

### **Step 6: Create Success Page**

Create `public/auth-success.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Login Successful</title>
</head>
<body>
    <script>
        const urlParams = new URLSearchParams(window.location.search);
        const user = JSON.parse(decodeURIComponent(urlParams.get('user')));
        localStorage.setItem('user', JSON.stringify(user));
        window.location.href = '/lobby.html';
    </script>
</body>
</html>
```

---

## ✅ Testing

1. **Restart your server:**
```bash
npm start
```

2. **Visit:**
```
http://localhost:3001/auth.html
```

3. **Click "Continue with Google"** or **"Continue with Instagram"**

4. **You should:**
   - See OAuth consent screen
   - Approve access
   - Redirect to lobby
   - Be logged in!

---

## 🚀 Production Deployment

When deploying to production (Vercel, Heroku, etc.):

1. **Add production URLs** to OAuth settings:
   - Google: Add `https://yourdomain.com` to authorized origins
   - Instagram: Add `https://yourdomain.com/api/auth/instagram/callback`

2. **Update `.env`:**
```bash
CALLBACK_URL=https://yourdomain.com
```

3. **Enable HTTPS cookies:**
```javascript
cookie: { secure: true, sameSite: 'none' }
```

---

## 🎯 Benefits

✅ **3x Higher Signup Rate** - One-click vs form filling  
✅ **No Password Management** - More secure  
✅ **Auto Profile Import** - Name, email, avatar  
✅ **Professional Look** - Like Netflix, Spotify  
✅ **Mobile Friendly** - Works great on phones  
✅ **Trusted** - Users trust Google/Instagram  

---

## 📱 For App Store/Play Store

When converting to mobile app:
- Use **Firebase Authentication** (easier for mobile)
- Or **Auth0** (handles everything)
- Both support Google & Instagram

---

## 🆘 Troubleshooting

**"Redirect URI mismatch"**
- Make sure callback URL in code matches OAuth settings exactly

**"Access blocked: This app's request is invalid"**
- Add your email as a test user in Google Console

**Instagram login not working**
- Make sure you accepted the tester invite on Instagram
- App must be in Development mode (not Live)

**Session not persisting**
- Check `SESSION_SECRET` is set in `.env`
- Make sure cookies are enabled

---

## 🎉 You're Done!

Your app now has professional OAuth authentication! Users can sign in with one click using Google or Instagram.

**Next steps:**
- Add Facebook login (similar process)
- Add Apple Sign In (for iOS)
- Add email verification
- Add profile pictures from OAuth

Need help? The OAuth buttons are already styled and ready to go! Just add your credentials and test!
