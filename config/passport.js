const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Serialize user for session
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

// Google OAuth Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'your-google-client-id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback'
},
async (accessToken, refreshToken, profile, done) => {
    try {
        // Check if user already exists
        let user = await User.findOne({ googleId: profile.id });
        
        if (user) {
            // User exists, update last login
            await user.updateLastLogin();
            return done(null, user);
        }
        
        // Check if email already exists with different auth provider
        const emailExists = await User.findOne({ email: profile.emails[0].value });
        
        if (emailExists) {
            // Link Google account to existing user
            emailExists.googleId = profile.id;
            emailExists.authProvider = 'google';
            await emailExists.save();
            await emailExists.updateLastLogin();
            return done(null, emailExists);
        }
        
        // Create new user
        const newUser = new User({
            googleId: profile.id,
            email: profile.emails[0].value,
            username: profile.displayName || profile.emails[0].value.split('@')[0],
            authProvider: 'google',
            avatar: '😎',
            age: 18, // Will be verified later
            ageVerified: false,
            country: ''
        });
        
        await newUser.save();
        done(null, newUser);
        
    } catch (error) {
        console.error('Google OAuth error:', error);
        done(error, null);
    }
}));

module.exports = passport;
