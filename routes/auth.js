const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { 
            id: user._id,
            username: user.username,
            email: user.email
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

// ==================== SIGN UP ====================
router.post('/signup', async (req, res) => {
    try {
        const { username, email, password, age, country } = req.body;
        
        // Validation
        if (!username || !email || !password || !age) {
            return res.status(400).json({ 
                error: 'Please provide username, email, password, and age' 
            });
        }
        
        // Check age requirement
        if (age < 18) {
            return res.status(403).json({ 
                error: 'You must be 18 or older to use this app' 
            });
        }
        
        // Check if user exists
        const existingUser = await User.findOne({ 
            $or: [{ email }, { username }] 
        });
        
        if (existingUser) {
            return res.status(400).json({ 
                error: existingUser.email === email 
                    ? 'Email already registered' 
                    : 'Username already taken' 
            });
        }
        
        // Create new user
        const user = new User({
            username,
            email,
            password,
            age,
            country: country || '',
            authProvider: 'email',
            ageVerified: age >= 18
        });
        
        await user.save();
        
        // Generate token
        const token = generateToken(user);
        
        // Return user data (without password)
        res.status(201).json({
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                age: user.age,
                ageVerified: user.ageVerified,
                country: user.country
            }
        });
        
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Failed to create account' });
    }
});

// ==================== SIGN IN ====================
router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validation
        if (!email || !password) {
            return res.status(400).json({ 
                error: 'Please provide email and password' 
            });
        }
        
        // Find user
        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Check password
        const isMatch = await user.comparePassword(password);
        
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Update last login
        await user.updateLastLogin();
        
        // Generate token
        const token = generateToken(user);
        
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                age: user.age,
                ageVerified: user.ageVerified,
                country: user.country,
                gamesPlayed: user.gamesPlayed
            }
        });
        
    } catch (error) {
        console.error('Signin error:', error);
        res.status(500).json({ error: 'Failed to sign in' });
    }
});

// ==================== VERIFY AGE ====================
router.post('/verify-age', async (req, res) => {
    try {
        const { userId, ageConfirmed } = req.body;
        
        if (!ageConfirmed) {
            return res.status(403).json({ 
                error: 'You must confirm you are 18 or older' 
            });
        }
        
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        user.ageVerified = true;
        await user.save();
        
        res.json({ 
            message: 'Age verified successfully',
            user: {
                id: user._id,
                ageVerified: user.ageVerified
            }
        });
        
    } catch (error) {
        console.error('Age verification error:', error);
        res.status(500).json({ error: 'Failed to verify age' });
    }
});

// ==================== GET PROFILE ====================
router.get('/profile', async (req, res) => {
    try {
        // Get token from header
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        
        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Get user
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({ user });
        
    } catch (error) {
        console.error('Profile error:', error);
        res.status(401).json({ error: 'Invalid token' });
    }
});

// ==================== UPDATE PROFILE ====================
router.put('/profile', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        
        const decoded = jwt.verify(token, JWT_SECRET);
        const { username, avatar, country } = req.body;
        
        const user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Update fields
        if (username) user.username = username;
        if (avatar) user.avatar = avatar;
        if (country) user.country = country;
        
        await user.save();
        
        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                username: user.username,
                avatar: user.avatar,
                country: user.country
            }
        });
        
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// ==================== GOOGLE OAUTH ====================

// Initiate Google OAuth
router.get('/google', (req, res, next) => {
    const passport = require('../config/passport');
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })(req, res, next);
});

// Google OAuth callback
router.get('/google/callback', (req, res, next) => {
    const passport = require('../config/passport');
    passport.authenticate('google', {
        session: false,
        failureRedirect: '/signin.html?error=google_auth_failed'
    }, async (err, user) => {
        if (err || !user) {
            console.error('Google auth error:', err);
            return res.redirect('/signin.html?error=google_auth_failed');
        }
        
        try {
            // Generate JWT token
            const token = generateToken(user);
            
            // Check if age verified
            if (!user.ageVerified) {
                // Redirect to age verification with token
                return res.redirect(`/age-verification.html?token=${token}&userId=${user._id}`);
            }
            
            // Redirect to lobby with token in URL (will be stored in localStorage)
            res.redirect(`/auth-success.html?token=${token}&user=${encodeURIComponent(JSON.stringify({
                id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                age: user.age,
                ageVerified: user.ageVerified,
                country: user.country
            }))}`);
            
        } catch (error) {
            console.error('Token generation error:', error);
            res.redirect('/signin.html?error=auth_failed');
        }
    })(req, res, next);
});

module.exports = router;
