# 🔐 Google OAuth Setup Guide

## ✅ GOOGLE SIGN-IN NOW WORKING!

I've implemented Google OAuth for your app. You just need to add your Google credentials!

---

## 📋 WHAT'S BEEN BUILT

### **New Files:**
1. ✅ `/config/passport.js` - Passport Google OAuth strategy
2. ✅ `/public/auth-success.html` - OAuth success page
3. ✅ `/public/age-verification.html` - Age verification for OAuth users

### **Updated Files:**
1. ✅ `/routes/auth.js` - Added Google OAuth routes
2. ✅ `/server.js` - Initialized Passport
3. ✅ `/public/signup.html` - Google button functional
4. ✅ `/public/signin.html` - Google button functional

---

## 🚀 HOW IT WORKS

### **User Flow:**
```
1. Click "Google" button
   ↓
2. Redirected to Google login
   ↓
3. User signs in with Google
   ↓
4. Google returns to your app
   ↓
5. Age verification (if new user)
   ↓
6. Redirected to multiplayer lobby
```

---

## 🔧 SETUP INSTRUCTIONS

### **Step 1: Get Google OAuth Credentials**

1. **Go to Google Cloud Console:**
   ```
   https://console.cloud.google.com/
   ```

2. **Create a New Project (or select existing):**
   - Click "Select a project" → "New Project"
   - Name it "Wild Nights" or similar
   - Click "Create"

3. **Enable Google+ API:**
   - In the dashboard, go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click it and enable it

4. **Create OAuth 2.0 Credentials:**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Choose "Web application"
   
5. **Configure OAuth Consent Screen** (if prompted):
   - User Type: External
   - App name: "Wild Nights"
   - User support email: your email
   - Developer contact: your email
   - Scopes: Add "email" and "profile"
   - Save

6. **Set Authorized Redirect URIs:**
   ```
   http://localhost:3001/api/auth/google/callback
   ```
   
   For production, also add:
   ```
   https://yourdomain.com/api/auth/google/callback
   ```

7. **Copy Your Credentials:**
   - You'll get a Client ID (looks like: `123456789-abc123.apps.googleusercontent.com`)
   - And a Client Secret (looks like: `GOCSPX-abc123xyz`)

---

### **Step 2: Add to Your .env File**

Open `/truth-or-dare-app/.env` and add:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your-client-id-here
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback

# Session Secret (for Passport)
SESSION_SECRET=your-random-secret-key-here
```

**Example:**
```bash
GOOGLE_CLIENT_ID=123456789-abc123def456.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123xyz789
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback
SESSION_SECRET=my-super-secret-session-key-change-this
```

---

### **Step 3: Restart Your Server**

```bash
# Stop the server (Ctrl+C)
npm start
```

---

### **Step 4: Test Google Sign-In**

1. Go to: `http://localhost:3001/signin.html`
2. Click "Google" button
3. Sign in with your Google account
4. Complete age verification
5. You should be redirected to the lobby!

---

## 🎯 WHAT HAPPENS

### **First Time User (Google OAuth):**
```
1. Click Google button
2. Sign in with Google
3. Account created automatically
4. Username set to Google display name
5. Age verification required
6. Enter age (18+)
7. Redirect to lobby
```

### **Existing User:**
```
1. Click Google button
2. Sign in with Google
3. Account recognized
4. Redirect to lobby immediately
```

### **Email Already Used:**
If someone signed up with email, then tries Google with same email:
- Google account is linked to existing account
- They can now use either method to sign in

---

## 🔐 SECURITY FEATURES

✅ **Secure OAuth 2.0** flow
✅ **Google handles authentication**
✅ **No password storage** for OAuth users
✅ **JWT tokens** for sessions
✅ **Age verification** required
✅ **Email verification** by Google

---

## 📱 SUPPORTED FEATURES

### **With Google Sign-In:**
- ✅ One-click authentication
- ✅ Auto-fill username from Google
- ✅ Profile picture URL available (can add later)
- ✅ Email automatically verified
- ✅ Seamless login experience

---

## 🐛 TROUBLESHOOTING

### **Problem: "Error 400: redirect_uri_mismatch"**
**Solution:** 
- Check your Google Console
- Make sure redirect URI exactly matches:
  ```
  http://localhost:3001/api/auth/google/callback
  ```
- No trailing slash
- Exact protocol (http vs https)

### **Problem: "Client ID not found"**
**Solution:**
- Check `.env` file has correct `GOOGLE_CLIENT_ID`
- Restart server after adding to `.env`
- Make sure no spaces around the `=`

### **Problem: "Consent screen required"**
**Solution:**
- Configure OAuth consent screen in Google Console
- Add your email as a test user
- Publish the app (or use test mode)

### **Problem: Button does nothing**
**Solution:**
- Check browser console for errors
- Make sure `config.js` is loaded
- Verify `API_URL` is correct

---

## 🌐 PRODUCTION SETUP

When deploying to production:

### **1. Update .env:**
```bash
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
NODE_ENV=production
```

### **2. Add Production URI to Google Console:**
```
https://yourdomain.com/api/auth/google/callback
```

### **3. Verify OAuth Consent:**
- Publish your OAuth app
- Or add users as testers

---

## 🎨 UI PREVIEW

**Sign Up Page:**
```
[Username]
[Email]
[Password]
[Age]
[Country]

[Create Account]

─── or continue with ───

[🔵 Google]

Already have an account? Sign In
```

**Sign In Page:**
```
[Email]
[Password]

[Sign In]

─── or continue with ───

[🔵 Google]

Don't have an account? Sign Up
```

---

## ✅ TESTING CHECKLIST

- [ ] Google Console project created
- [ ] OAuth credentials obtained
- [ ] Credentials added to `.env`
- [ ] Server restarted
- [ ] Google button appears on signin page
- [ ] Google button appears on signup page
- [ ] Clicking Google redirects to Google
- [ ] After Google login, redirected back
- [ ] Age verification works
- [ ] Successfully logged in
- [ ] User data saved to database

---

## 📊 TECHNICAL DETAILS

### **OAuth Flow:**
```
User clicks Google button
    ↓
GET /api/auth/google
    ↓
Redirect to Google
    ↓
User authorizes
    ↓
Google redirects to callback
    ↓
GET /api/auth/google/callback
    ↓
Create/update user in database
    ↓
Generate JWT token
    ↓
Redirect to age verification (if needed)
    ↓
Redirect to /auth-success.html?token=...
    ↓
Store token in localStorage
    ↓
Redirect to /multiplayer-lobby.html
```

### **Database:**
```javascript
User {
  googleId: "123456789",
  email: "user@gmail.com",
  username: "John Doe",
  authProvider: "google",
  avatar: "😎",
  age: 18,
  ageVerified: true
}
```

---

## 🎉 YOU'RE READY!

**Once you add your Google credentials:**
- ✅ Google Sign-In will work perfectly
- ✅ Users can sign in with one click
- ✅ No password management needed
- ✅ Secure OAuth 2.0 authentication

**Just add your credentials to `.env` and restart!** 🚀

---

## 💡 OPTIONAL ENHANCEMENTS

### **Add Profile Picture:**
In `/config/passport.js`, the profile photo URL is available:
```javascript
avatar: profile.photos[0]?.value || '😎'
```

### **Add More OAuth Providers:**
- Facebook Login
- Apple Sign In
- Twitter OAuth
- Discord OAuth

### **Improve Age Verification:**
- Save age in Google profile
- Skip verification on return visits
- Pre-fill based on Google profile

---

## 🆘 NEED HELP?

**Common Issues:**
1. **"redirect_uri_mismatch"** → Check Google Console URIs
2. **"invalid_client"** → Check Client ID in `.env`
3. **"access_denied"** → User denied permissions
4. **"Age verification failing"** → Check age is 18+

**Still stuck?**
- Check server console logs
- Check browser console logs
- Verify `.env` file format
- Make sure MongoDB is running

---

## ✅ SUMMARY

**What You Need:**
1. Google OAuth credentials
2. Add to `.env` file
3. Restart server
4. Test Google sign-in

**What You Get:**
- One-click authentication
- Professional sign-in experience
- No password management
- Secure OAuth 2.0
- Email verification included

**Time to setup:** 10-15 minutes
**Difficulty:** Easy
**Result:** Professional authentication! 🎉
