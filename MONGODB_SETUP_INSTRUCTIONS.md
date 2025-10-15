# 🔐 MONGODB CONFIGURATION - COPY THESE VALUES

## ✅ YOUR MONGODB ATLAS IS READY!

**Connection String:** `mongodb+srv://manikpsr_db_user:wbw85BnQslkyt2Mu@cluster0.6oiqk71.mongodb.net/wildnights?retryWrites=true&w=majority&appName=Cluster0`

---

## 📝 STEP 1: Update Your .env File

**Open this file in your code editor:**
```
/Users/manik/Desktop/XXX/Businessess/Astrology Couple /CascadeProjects/windsurf-project/truth-or-dare-app/.env
```

**Replace the ENTIRE contents with this:**

```env
# Wild Nights - Environment Variables

# MongoDB Atlas Connection (PRODUCTION)
MONGODB_URI=mongodb+srv://manikpsr_db_user:wbw85BnQslkyt2Mu@cluster0.6oiqk71.mongodb.net/wildnights?retryWrites=true&w=majority&appName=Cluster0

# Server Configuration
PORT=3001
NODE_ENV=production

# Admin Password (change this!)
ADMIN_PASSWORD=admin123changeme

# JWT Secret (for authentication)
JWT_SECRET=wildnights-super-secret-jwt-key-12345-change-in-production

# Session Secret
SESSION_SECRET=wildnights-session-secret-67890-change-this-too

# Rate Limiting
RATE_LIMIT_SUBMISSIONS=5

# AI Moderation (optional - keep disabled for now)
AI_MODERATION_ENABLED=false
AI_MODERATION_THRESHOLD=0.7
OPENAI_API_KEY=

# CORS - Frontend URL (will update this after Vercel deployment)
FRONTEND_URL=http://localhost:3000
```

**Save the file!**

---

## 🧪 STEP 2: Test Database Connection Locally

**Run this command in your terminal:**

```bash
cd /Users/manik/Desktop/XXX/Businessess/Astrology\ Couple\ /CascadeProjects/windsurf-project/truth-or-dare-app

node server.js
```

**You should see:**
```
✅ MongoDB connected successfully
🚀 Server running on port 3001
```

**If you see errors:**
- Take a screenshot
- Copy the error message
- Tell me what it says
- I'll fix it!

**If it works:**
- Press `Ctrl+C` to stop the server
- Tell me: "Database connected successfully!"
- We'll move to deployment!

---

## 📊 STEP 3: Verify MongoDB Atlas Dashboard

**Go back to MongoDB Atlas:**
1. Click "Database" in left sidebar
2. Click "Browse Collections"
3. You should see database name: `wildnights`
4. If empty, that's OK - it will populate when you add questions

---

## 🚀 NEXT STEPS (After Testing):

Once database connection works:

1. ✅ Set up GitHub account (if needed)
2. ✅ Push code to GitHub
3. ✅ Deploy backend to Railway
4. ✅ Deploy frontend to Vercel
5. ✅ Update CORS settings
6. ✅ **YOUR APP IS LIVE!**

---

## 🔒 SECURITY NOTES:

**Keep These Secret:**
- Your MongoDB password: `wbw85BnQslkyt2Mu`
- Your connection string
- JWT_SECRET
- SESSION_SECRET

**Never share these or post them publicly!**

---

## ⚙️ RAILWAY ENVIRONMENT VARIABLES (For Later)

When you deploy to Railway, add these variables:

```
MONGODB_URI=mongodb+srv://manikpsr_db_user:wbw85BnQslkyt2Mu@cluster0.6oiqk71.mongodb.net/wildnights?retryWrites=true&w=majority&appName=Cluster0

PORT=3001

NODE_ENV=production

JWT_SECRET=wildnights-super-secret-jwt-key-12345-change-in-production

SESSION_SECRET=wildnights-session-secret-67890-change-this-too

ADMIN_PASSWORD=admin123changeme

RATE_LIMIT_SUBMISSIONS=5

AI_MODERATION_ENABLED=false

FRONTEND_URL=https://your-vercel-url.vercel.app
```

(I'll update the FRONTEND_URL once you deploy to Vercel)

---

## ✅ CHECKLIST:

- [ ] Opened .env file in code editor
- [ ] Copied and pasted the new configuration
- [ ] Saved the .env file
- [ ] Ran `node server.js` in terminal
- [ ] Saw "MongoDB connected successfully" message
- [ ] Stopped server with Ctrl+C
- [ ] Ready for next step!

---

## 🆘 TROUBLESHOOTING:

### Error: "MongoServerError: Authentication failed"
**Solution:** Password is wrong in connection string
- Double-check password: `wbw85BnQslkyt2Mu`
- Make sure no extra spaces

### Error: "MongoNetworkError: connection timed out"
**Solution:** IP not whitelisted
- Go to MongoDB Atlas → Network Access
- Make sure `0.0.0.0/0` is added
- Wait 1 minute and try again

### Error: "Cannot find module 'mongoose'"
**Solution:** Install dependencies
```bash
npm install
```

### Error: "EADDRINUSE: address already in use"
**Solution:** Port 3001 is already in use
- Kill the process using port 3001
- Or change PORT to 3002 in .env

---

## 📞 CURRENT STATUS:

**Tell me when you've:**
1. ✅ Updated .env file
2. ✅ Tested with `node server.js`
3. ✅ Saw success message

**Then say: "Database is connected! What's next?"**

And I'll guide you through GitHub setup and deployment! 🚀

---

## 💾 BACKUP YOUR PASSWORD!

**Save this somewhere safe:**
- Username: `manikpsr_db_user`
- Password: `wbw85BnQslkyt2Mu`
- Cluster: `cluster0.6oiqk71.mongodb.net`

You'll need these if you ever reset the connection!
