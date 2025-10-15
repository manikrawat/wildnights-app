# ✅ DEPLOYMENT CHECKLIST - Do These in Order!

## 🎯 YOUR MISSION: Get App Live in 1 Hour

---

## ☐ STEP 1: MongoDB Atlas (10 min)

### Action Items:
1. [ ] Go to: https://www.mongodb.com/cloud/atlas/register
2. [ ] Sign up (use Google for fastest)
3. [ ] Click "Create Deployment" → Choose FREE M0
4. [ ] Wait 3-5 min for cluster to be ready
5. [ ] Create database user:
   - Username: `wildnights`
   - Password: **Autogenerate** (SAVE THIS!)
6. [ ] Add IP: `0.0.0.0/0` (allow from anywhere)
7. [ ] Click "Connect" → "Drivers" → Copy connection string
8. [ ] Save this string: `mongodb+srv://wildnights:PASSWORD@cluster0.xxxxx.mongodb.net/wildnights`

**✋ STOP HERE - Come back and tell me: "Step 1 done!"**

---

## ☐ STEP 2: Update Your Code (2 min)

### I'll do this for you once you finish Step 1!

You'll need to give me:
- Your MongoDB connection string
- I'll update your .env file
- I'll update config.js

**✋ STOP HERE - Wait for me to update files**

---

## ☐ STEP 3: Create GitHub Account (if needed) (3 min)

### Action Items:
1. [ ] Go to: https://github.com/signup
2. [ ] Create free account
3. [ ] Verify email
4. [ ] Tell me your GitHub username

**✋ STOP HERE - Tell me: "GitHub ready!"**

---

## ☐ STEP 4: Push Code to GitHub (5 min)

### I'll guide you through these commands:

```bash
cd /Users/manik/Desktop/XXX/Businessess/Astrology\ Couple\ /CascadeProjects/windsurf-project/truth-or-dare-app

git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

git init
git add .
git commit -m "Initial commit"
git branch -M main

# You'll create repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/wildnights.git
git push -u origin main
```

**✋ STOP HERE - Tell me when pushed!**

---

## ☐ STEP 5: Deploy Backend to Railway (10 min)

### Action Items:
1. [ ] Go to: https://railway.app
2. [ ] Sign in with GitHub
3. [ ] Click "New Project" → "Deploy from GitHub repo"
4. [ ] Select your `wildnights` repo
5. [ ] Click "Deploy"
6. [ ] Go to "Variables" tab
7. [ ] Add these variables:
   ```
   MONGODB_URI=(your connection string)
   PORT=3001
   NODE_ENV=production
   JWT_SECRET=your-secret-key-12345
   SESSION_SECRET=your-session-secret-67890
   ```
8. [ ] Wait 2-3 min for deployment
9. [ ] Copy your Railway URL (looks like: `xyz.railway.app`)

**✋ STOP HERE - Give me your Railway URL!**

---

## ☐ STEP 6: Deploy Frontend to Vercel (8 min)

### Action Items:
1. [ ] Go to: https://vercel.com/signup
2. [ ] Sign in with GitHub
3. [ ] Click "Add New Project"
4. [ ] Import your GitHub repo
5. [ ] Set Root Directory to: `public`
6. [ ] Click "Deploy"
7. [ ] Wait 2 min
8. [ ] Copy your Vercel URL

**✋ STOP HERE - Tell me your Vercel URL!**

---

## ☐ STEP 7: Update CORS Settings (2 min)

### I'll do this for you!

Once you give me your Vercel URL, I'll:
- Update Railway environment variables
- Add your Vercel URL to CORS whitelist
- Redeploy backend

---

## ☐ STEP 8: Test Your Live App! (5 min)

### Test These:
1. [ ] Open your Vercel URL in browser
2. [ ] Click through age verification
3. [ ] See all 7 games
4. [ ] Click Truth or Dare
5. [ ] Select category
6. [ ] Draw a card
7. [ ] **Question appears!** 🎉
8. [ ] Test upvote/downvote
9. [ ] Try all 7 games

---

## 🎊 SUCCESS!

Your app is now LIVE on the internet!

Anyone can visit your Vercel URL and play!

---

## 📝 CURRENT STATUS:

**Where are you now?**
- [ ] Starting Step 1 (MongoDB)
- [ ] Finished Step 1, ready for Step 2
- [ ] Have GitHub account
- [ ] Code pushed to GitHub
- [ ] Backend deployed to Railway
- [ ] Frontend deployed to Vercel
- [ ] Everything working!

**Tell me which step you're on and I'll help you through it!**

---

## 🆘 NEED HELP?

**If anything breaks:**
1. Take screenshot
2. Copy error message  
3. Tell me which step
4. I'll fix it immediately!

---

## 💰 REMINDER: This is 100% FREE!

- MongoDB Atlas: FREE (512MB)
- Railway: FREE ($5 credit/month)
- Vercel: FREE
- GitHub: FREE

**Total cost: $0** ✅

---

**READY? START WITH STEP 1!**

Go to: https://www.mongodb.com/cloud/atlas/register

Then come back and tell me: "Step 1 done!" with your connection string.

Let's do this! 🚀
