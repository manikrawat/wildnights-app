require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;

// Import new modules
const { initializeOpenAI, moderateWithAI } = require('./ai-moderation');
const { connectDB, isConnected, submissionOperations } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize services
initializeOpenAI();
connectDB();

// Socket.io setup
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');

// CORS configuration based on environment
const corsOptions = {
    origin: NODE_ENV === 'production' 
        ? [process.env.FRONTEND_URL, 'https://wildnights.app', 'https://www.wildnights.app']
        : '*',
    credentials: true,
    optionsSuccessStatus: 200
};

const io = new Server(server, {
    cors: corsOptions
});

// Security Headers Middleware
app.use((req, res, next) => {
    // Prevent XSS attacks
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Content Security Policy
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.qrserver.com;"
    );
    
    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // HTTPS Only (in production)
    if (NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    
    next();
});

// Rate Limiting (simple implementation)
const rateLimit = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute

app.use((req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    if (!rateLimit.has(ip)) {
        rateLimit.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
        return next();
    }
    
    const clientData = rateLimit.get(ip);
    
    if (now > clientData.resetTime) {
        clientData.count = 1;
        clientData.resetTime = now + RATE_LIMIT_WINDOW;
        return next();
    }
    
    if (clientData.count >= MAX_REQUESTS) {
        return res.status(429).json({ 
            error: 'Too many requests. Please slow down.' 
        });
    }
    
    clientData.count++;
    next();
});

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== PASSPORT SETUP ====================

// Initialize Passport for OAuth
const passport = require('./config/passport');
const session = require('express-session');

app.use(session({
    secret: process.env.SESSION_SECRET || JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(passport.initialize());
app.use(passport.session());

// ==================== AUTH & ROOM ROUTES ====================

// Import route handlers
const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);

// Initialize Socket.io handlers
const socketHandlers = require('./socket-handlers');
socketHandlers(io);

// ==================== DATA STORAGE ====================

// In-memory storage for custom questions
let customQuestions = {
  normal: { truths: [], dares: [] },
  couple: { truths: [], dares: [] },
  party: { truths: [], dares: [] },
  spicy: { truths: [], dares: [] }
};

// Question voting storage
let questionVotes = {};

// Track recently shown questions to avoid repeats
const recentQuestions = new Map();

// Track recently shown NHIE statements
const recentNHIE = new Map();

// Track recently shown MLT questions
const recentMLT = new Map();

// Rooms storage
let rooms = [];

// Load premium packs
let premiumPacks = {};
try {
  const packsData = require('./data/premium-packs.json');
  premiumPacks = packsData;
} catch (error) {
  console.log('Error loading premium packs:', error);
}

// ==================== GAME DATA (MUST BE BEFORE API ROUTES) ====================

// Pre-defined questions for each category
const questions = {
  normal: {
    truths: [
      "What's the most embarrassing thing you've ever done?",
      "Have you ever lied to your best friend?",
      "What's your biggest fear?",
      "What's the worst date you've ever been on?",
      "Have you ever cheated on a test?",
      "What's your most embarrassing childhood memory?",
      "Have you ever stolen anything?",
      "What's the biggest lie you've ever told?",
      "Who was your first crush?",
      "What's something you've never told anyone?",
      "What's your guilty pleasure?",
      "Have you ever ghosted someone?",
      "What's the most childish thing you still do?",
      "What's the weirdest dream you've ever had?",
      "Have you ever pretended to be sick to skip work/school?",
      "What's your most irrational fear?",
      "What's the most embarrassing thing in your room?",
      "What's your biggest insecurity?",
      "What's the worst haircut you've ever had?",
      "Have you ever peed in a pool?",
      "What's your most embarrassing nickname?",
      "What's the longest you've gone without showering?",
      "What's your most embarrassing autocorrect fail?",
      "What's the worst gift you've ever received?",
      "What's your most embarrassing fashion phase?",
      "What's the most embarrassing song on your playlist?",
      "What's your worst habit?",
      "What's the most embarrassing thing your parents have done?",
      "Have you ever cried during a kids' movie?",
      "What's your secret talent that no one knows about?",
      "Have you ever laughed at an inappropriate time?",
      "What's the most embarrassing text you've sent to the wrong person?",
      "What's your biggest pet peeve?",
      "What's the most embarrassing thing you've done while drunk?",
      "Have you ever had a crush on a teacher?",
      "What's your most embarrassing moment at school/work?",
      "What's the weirdest food combination you secretly love?",
      "Have you ever walked into a glass door?",
      "What's the most ridiculous argument you've had?",
      "Have you ever sent a text meant for someone else to the wrong person?",
      "What's your most useless skill?",
      "Have you ever waved at someone who wasn't waving at you?",
      "What's the dumbest way you've injured yourself?",
      "Have you ever fallen asleep in public?",
      "What's your guilty TV show?",
      "Have you ever pretended to work when your boss walked by?",
      "What's the most money you've wasted on something stupid?",
      "Have you ever blamed a fart on someone else?",
      "What's the weirdest thing you've done when home alone?",
      "Have you ever Googled yourself?",
      "What's your phone's most embarrassing photo?",
      "Have you ever fallen in public?",
      "What's the longest you've worn the same underwear?",
      "Have you ever practiced conversations with yourself?",
      "What's your secret comfort food?",
      "Have you ever made up an excuse to leave a party?",
      "What's the weirdest thing you've searched online?",
      "Have you ever talked to your pet like they're human?",
      "What's your most irrational pet peeve?",
      "Have you ever ugly cried over something silly?"
    ],
    dares: [
      "Do your best impression of a celebrity",
      "Speak in an accent for the next 3 rounds",
      "Let someone else style your hair",
      "Dance with no music for 1 minute",
      "Do 20 push-ups",
      "Eat a spoonful of a condiment",
      "Post an embarrassing photo on social media",
      "Call a random contact and sing them a song",
      "Do your best animal impression",
      "Let the group go through your phone for 2 minutes",
      "Wear socks on your hands for the next 3 rounds",
      "Talk without closing your mouth",
      "Do a handstand or try to",
      "Moonwalk across the room",
      "Act like a monkey for 1 minute",
      "Speak in rhymes for the next 3 rounds",
      "Do 10 burpees",
      "Let someone draw on your face with marker",
      "Eat a raw onion slice",
      "Do your best runway walk",
      "Sing everything you say for the next 2 rounds",
      "Do the worm dance move",
      "Let someone tickle you for 30 seconds",
      "Wear your clothes backwards for the next 3 rounds",
      "Do your best opera singing",
      "Plank for 1 minute",
      "Let someone go through your photos",
      "Do 20 jumping jacks",
      "Speak in a baby voice for 2 rounds",
      "Do your best TikTok dance",
      "Let someone style your outfit",
      "Eat something without using your hands",
      "Do your best yoga pose",
      "Freestyle rap for 30 seconds",
      "Do the chicken dance",
      "Let someone read your last 5 text messages",
      "Balance a spoon on your nose for 30 seconds",
      "Do your best magic trick",
      "Speak only in questions for 2 rounds",
      "Do 15 squats",
      "Let someone choose your next profile picture",
      "Eat a spoonful of hot sauce",
      "Do your best standup comedy routine",
      "Walk like a crab for 1 minute",
      "Let someone give you a new hairstyle",
      "Do your best beatbox",
      "Speak in slow motion for 2 rounds",
      "Do the Macarena",
      "Let someone write a status on your social media",
      "Eat a lemon wedge"
    ]
  },
  couple: {
    truths: [
      "What first attracted you to your partner?",
      "What's your favorite memory with your partner?",
      "Have you ever had a dream about your partner?",
      "What's one thing you'd change about your relationship?",
      "What's the most romantic thing your partner has done?",
      "What's your partner's most annoying habit?",
      "What's your favorite physical feature of your partner?",
      "What's your ideal date night?",
      "What's one thing you wish your partner did more often?",
      "Have you ever been jealous of your partner's ex?",
      "What's the sweetest thing your partner has said to you?",
      "What's your love language?",
      "What's one thing you're afraid to tell your partner?",
      "When did you know you were in love with your partner?",
      "What's your favorite thing about your relationship?",
      "What song reminds you of your partner?",
      "What's the most thoughtful gift your partner has given you?",
      "What do you admire most about your partner?",
      "What's your favorite way your partner shows affection?",
      "What's one thing your partner does that makes you smile?",
      "What's your favorite pet name for your partner?",
      "What's your dream vacation destination with your partner?",
      "What's the funniest moment you've shared together?",
      "What quality of your partner do you want to learn from?",
      "What's your favorite inside joke together?",
      "How do you like to celebrate special occasions together?",
      "What's the best advice your partner has given you?",
      "What's your favorite way to spend a lazy day together?",
      "What's one thing that makes your relationship unique?",
      "What future goal are you most excited to achieve together?",
      "What's your partner's hidden talent?",
      "What's the most meaningful conversation you've had?",
      "What tradition do you want to start together?",
      "What does your partner do that makes you feel appreciated?",
      "What's your favorite photo of you two together?"
    ],
    dares: [
      "Give your partner a 2-minute massage",
      "Whisper something romantic in your partner's ear",
      "Recreate your first kiss",
      "Slow dance with your partner",
      "Write a love poem and read it out loud",
      "Give your partner 10 kisses in 10 different places",
      "Look into your partner's eyes without laughing for 1 minute",
      "Feed your partner a snack blindfolded",
      "Give your partner a compliment in a funny voice",
      "Act out how you first met",
      "Draw a portrait of your partner",
      "Serenade your partner with a love song",
      "Give your partner a piggyback ride",
      "Tell your partner 5 things you love about them",
      "Create a secret handshake with your partner",
      "Text your partner a romantic message right now",
      "Do a couples yoga pose together",
      "Share your favorite date memory in detail",
      "Make up a romantic story about how you'll be in 10 years",
      "Give your partner a foot massage",
      "Compliment your partner for 1 minute straight",
      "Plan your dream date night together out loud",
      "Share 3 things you're grateful for about your partner",
      "Recreate your favorite photo together",
      "Tell your partner what you love most about them in another language",
      "Dance to your favorite song together",
      "Give your partner butterfly kisses",
      "Share your most romantic fantasy involving your partner",
      "Tell the group your favorite quality about your partner",
      "Create a couples bucket list together",
      "Give your partner a hand massage while maintaining eye contact",
      "Share the moment you realized you loved your partner",
      "Describe your perfect future together",
      "Give your partner an Eskimo kiss",
      "Tell your partner something you've been meaning to say"
    ]
  },
  party: {
    truths: [
      "What's the craziest thing you've done at a party?",
      "What's the drunkest you've ever been?",
      "Have you ever kissed someone in this room?",
      "What's your go-to karaoke song?",
      "Have you ever been kicked out of a bar or club?",
      "What's the most embarrassing drunk text you've sent?",
      "Have you ever woken up and not remembered the night before?",
      "What's the wildest party you've ever been to?",
      "Have you ever crashed a party?",
      "What's your most embarrassing party story?",
      "Have you ever hooked up with someone at a party?",
      "What's the longest you've partied without sleep?",
      "Have you ever played strip poker?",
      "What's your drink of choice when partying?",
      "What's the worst hangover you've ever had?",
      "Have you ever made out with a stranger at a party?",
      "What's the most adventurous thing you've done while drunk?",
      "Have you ever been in a drinking competition?",
      "What's the funniest thing you've done while drunk?",
      "Have you ever drunk dialed someone?",
      "What's your party trick?",
      "Have you ever gone streaking?",
      "What's the most ridiculous dare you've completed at a party?",
      "Have you ever been the last one standing at a party?",
      "What's your craziest festival or concert experience?",
      "Have you ever partied with someone famous?",
      "What's the most embarrassing thing you've done for attention at a party?",
      "Have you ever had a wardrobe malfunction at a party?",
      "What's the worst decision you've made while partying?",
      "Have you ever stolen something from a party?",
      "What's your go-to dance move when you're drunk?",
      "Have you ever been in a bar fight?",
      "What's the weirdest place you've woken up after a night out?",
      "Have you ever pregamed too hard?",
      "What's your most epic party entrance story?",
      "Have you ever photobombed someone at a party?",
      "What's the most you've spent on a night out?",
      "Have you ever had a tequila-induced confession?",
      "What's your wildest spring break story?",
      "Have you ever been escorted out of a venue?"
    ],
    dares: [
      "Take a shot",
      "Do a body shot off someone",
      "Twerk for 30 seconds",
      "Let someone draw on your face",
      "Chug your drink",
      "Do the worm",
      "Lap dance for someone in the room",
      "Belly dance for 1 minute",
      "Do your best stripper move",
      "Kiss the person to your left",
      "Take off an article of clothing",
      "Do 7 minutes in heaven with someone",
      "Sing karaoke of the group's choice",
      "Do a handstand against the wall",
      "Make up a freestyle rap about someone in the room",
      "Do the limbo to the ground",
      "Spin around 10 times and try to walk straight",
      "Let someone give you a temporary tattoo",
      "Wear your clothes inside out for the rest of the game",
      "Do your best impression of a drunk person",
      "Take a selfie with everyone and post it",
      "Do the splits or attempt to",
      "Let someone style your hair for the rest of the night",
      "Drink a mystery concoction made by the group",
      "Do your best runway walk in slow motion",
      "Attempt to breakdance for 30 seconds",
      "Let someone put makeup on you blindfolded",
      "Do a trust fall with someone",
      "Speak in a British accent for the next 3 rounds",
      "Do pushups until you can't anymore",
      "Let the group go through your phone for 1 minute",
      "Dance with a broom for 1 minute",
      "Do your best impression of the person to your right",
      "Spin a bottle and kiss whoever it lands on",
      "Do 10 burpees",
      "Let someone write a word on your forehead",
      "Eat a spoonful of a condiment mixed by the group",
      "Do the chicken dance",
      "Give a toast to someone in the room",
      "Do a dramatic reading of your last text message"
    ]
  },
  spicy: {
    truths: [
      "What's the naughtiest fantasy you've never shared with anyone?",
      "If you could have a one-night stand with anyone here, who would it be?",
      "What's the most daring place you've gotten intimate?",
      "Describe your ideal night of passion in 3 words.",
      "What's your secret turn-on that most people don't know about?",
      "Have you ever had an erotic dream about someone in this room?",
      "What's the sexiest thing someone has ever done to you?",
      "If you could be a fly on the wall during anyone's intimate moment, whose?",
      "What's your guilty pleasure when it comes to romance novels or adult content?",
      "Have you ever recorded yourself? Would you do it again?",
      "What's the most risqué photo you've ever sent or received?",
      "If you had a hall pass, who would you use it on?",
      "What's your go-to move to seduce someone?",
      "Have you ever had a friends-with-benefits arrangement? How did it end?",
      "Describe your perfect foreplay in detail.",
      "What's something you've tried in bed that you'd never do again?",
      "Have you ever fantasized about someone while with someone else?",
      "What's your body count and do you wish it was higher or lower?",
      "What's the wildest hookup story you have?",
      "Have you ever role-played? What was the scenario?",
      "What's your favorite position and why does it work for you?",
      "Have you ever been walked in on during an intimate moment?",
      "What's the most adventurous thing you've done in the bedroom?",
      "If you could only use one word to describe your performance in bed, what would it be?",
      "What's the sexiest outfit you've worn to impress someone?",
      "Have you ever used food during intimacy? Tell us more!",
      "What's your favorite type of kiss?",
      "Have you ever skinny dipped with someone you were attracted to?",
      "What's the most embarrassing thing that's happened during sex?",
      "If you could have a threesome, who would your two picks be?",
      "What's your secret kink or fetish?",
      "Have you ever had a one-night stand you regretted?",
      "What's the longest intimate session you've had?",
      "Have you ever been blindfolded or tied up? Did you like it?",
      "What's the most romantic thing someone has done before getting intimate?",
      "If you could reenact any movie love scene, which would it be?",
      "What's your biggest turn-off in the bedroom?",
      "Have you ever sexted the wrong person by accident?",
      "What's the most daring thing you've done in public?",
      "If you could have one passionate night with any celebrity, who?",
      "What's the hottest text you've ever received?",
      "Have you ever made the first move? How did it go?",
      "What's your favorite part of someone's body?",
      "Have you ever had shower or bath intimacy?",
      "What song would you want playing during your most passionate moment?",
      "Have you ever been with more than one person at the same time?",
      "What's the most creative place you've gotten busy?",
      "If you could relive one intimate moment, which would it be?",
      "What's the naughtiest thing you've done in a car?",
      "Have you ever had a vacation romance?",
      "What's your opinion on toys in the bedroom?",
      "Have you ever had an intimate moment with someone you just met?",
      "What's the most sensitive spot on your body?",
      "If you could describe your ideal lover in 3 words, what would they be?",
      "Have you ever been with someone significantly older or younger?",
      "What's the longest you've made someone wait before being intimate?",
      "Have you ever regretted not making a move on someone?",
      "What's your favorite type of lingerie on someone else?",
      "Have you ever faked it? Why?",
      "What's the most seductive thing someone can whisper in your ear?",
      "Have you ever had a crush on your friend's partner?"
    ],
    dares: [
      "Demonstrate your favorite kissing technique on your hand",
      "Describe your ideal sexual encounter in detail",
      "Show everyone your sexiest dance move",
      "Send a flirty text to someone in the room",
      "Act out your favorite position (clothed)",
      "Give someone a sensual shoulder massage for 2 minutes",
      "Whisper your dirtiest thought to the person next to you",
      "Show the group your best seductive face and hold it for 10 seconds",
      "Describe your last sexual dream in vivid detail",
      "Do a sexy crawl across the room",
      "Bite your lip seductively while making eye contact with someone",
      "Demonstrate how you like to be kissed on your hand",
      "Share your most used emoji when sexting",
      "Lick your lips seductively for 10 seconds",
      "Give someone a lap dance for 30 seconds",
      "Remove one piece of clothing",
      "Kiss someone's neck slowly",
      "Show your best bedroom eyes to someone for 30 seconds",
      "Trace your finger along someone's arm slowly and seductively",
      "Whisper something dirty in someone's ear",
      "Show how you would seduce someone across the room",
      "Do your best striptease move (keep it classy)",
      "Give someone a seductive wink and tell them why you picked them",
      "Describe what turns you on using only hand gestures",
      "Slowly eat a banana or strawberry in the sexiest way possible",
      "Give someone a sensual hand massage",
      "Show your best 'come hither' look",
      "Demonstrate your signature move in bed (clothed version)",
      "Do a slow motion sexy walk across the room",
      "Tell someone your biggest turn-on while looking into their eyes",
      "Show everyone how you flirt through text messages",
      "Perform a sultry dance to the next song that plays",
      "Give someone a foot massage with eye contact",
      "Describe the perfect make-out session",
      "Show your best pouty face to someone",
      "Whisper sweet nothings to someone for 30 seconds",
      "Demonstrate your best flirting technique",
      "Give someone bedroom eyes for the rest of the game",
      "Tell someone what you'd do if you had them alone for an hour",
      "Show your sexiest photo on your phone to the group"
    ]
  }
};

// Never Have I Ever Statements
const nhieStatements = {
  normal: [
    "Never have I ever pretended to be on a phone call to avoid someone",
    "Never have I ever stalked my crush on social media for over an hour",
    "Never have I ever accidentally liked someone's photo from 3 years ago",
    "Never have I ever faked being sick to get out of plans",
    "Never have I ever Googled myself to see what comes up",
    "Never have I ever walked into a glass door or window",
    "Never have I ever waved at someone who wasn't waving at me",
    "Never have I ever practiced a conversation in the mirror",
    "Never have I ever sung in the shower thinking I sound amazing",
    "Never have I ever cried during a Disney or Pixar movie",
    "Never have I ever pretended to know a song and sang the wrong lyrics",
    "Never have I ever laughed at a joke I didn't understand",
    "Never have I ever farted and blamed it on someone else",
    "Never have I ever peed in a pool or ocean",
    "Never have I ever taken multiple selfies to get the perfect one",
    "Never have I ever had an imaginary argument in my head and won",
    "Never have I ever eaten food that fell on the floor (5-second rule)",
    "Never have I ever screenshot a conversation to show my friends",
    "Never have I ever created a finsta (fake Instagram) account",
    "Never have I ever ghosted someone instead of breaking up properly",
    "Never have I ever pretended to be asleep to avoid talking",
    "Never have I ever snooped through someone's phone",
    "Never have I ever read someone's diary or private messages",
    "Never have I ever re-gifted a present I didn't want",
    "Never have I ever faked an orgasm... of laughter at a bad joke",
    "Never have I ever gotten food stuck in my teeth on a date",
    "Never have I ever tripped in public and acted like nothing happened",
    "Never have I ever forgotten someone's name seconds after meeting them",
    "Never have I ever made up a fake excuse to leave a party",
    "Never have I ever pretended to be busy to avoid hanging out",
    "Never have I ever had a crush on a teacher or professor",
    "Never have I ever cheated on a test or exam",
    "Never have I ever lied on my resume or dating profile",
    "Never have I ever called in sick to work when I was perfectly fine",
    "Never have I ever stolen something (even something small)",
    "Never have I ever eavesdropped on a conversation I shouldn't have",
    "Never have I ever ugly cried over a TV show or movie",
    "Never have I ever binge-watched an entire season in one sitting",
    "Never have I ever fallen asleep during a movie at the theater",
    "Never have I ever sent a text to the wrong person",
    "Never have I ever had an embarrassing autocorrect moment",
    "Never have I ever texted an ex at 2am",
    "Never have I ever looked at my phone during a conversation and pretended to listen",
    "Never have I ever judged someone for their music taste",
    "Never have I ever pretended to like a gift I absolutely hated",
    "Never have I ever lied to my best friend",
    "Never have I ever talked to myself when alone",
    "Never have I ever danced when I thought no one was watching (but someone was)",
    "Never have I ever believed in a wild conspiracy theory",
    "Never have I ever had a secret I've never told anyone"
  ],
  couple: [
    "Never have I ever stalked my partner's ex on social media",
    "Never have I ever snooped through my partner's phone without permission",
    "Never have I ever thought about someone else during intimate moments",
    "Never have I ever faked an orgasm with my partner",
    "Never have I ever compared my partner to my ex (in my head)",
    "Never have I ever had a crush on my partner's friend or sibling",
    "Never have I ever deleted texts or DMs I didn't want my partner to see",
    "Never have I ever kept in touch with an ex behind my partner's back",
    "Never have I ever had a dating app while in a relationship",
    "Never have I ever lied about where I was or who I was with",
    "Never have I ever had feelings for someone else while in my relationship",
    "Never have I ever fantasized about my ex while with my current partner",
    "Never have I ever been tempted to cheat on my partner",
    "Never have I ever emotionally cheated (without physical contact)",
    "Never have I ever kissed someone else while in a relationship",
    "Never have I ever slept with someone else while in a relationship",
    "Never have I ever had a backup plan or 'plan B' person",
    "Never have I ever been in love with two people at the same time",
    "Never have I ever gone through my partner's wallet or purse",
    "Never have I ever read my partner's diary or private notes",
    "Never have I ever pretended to like my partner's friends or family",
    "Never have I ever faked being interested in my partner's hobbies",
    "Never have I ever wished my partner looked more like someone else",
    "Never have I ever thought 'I can do better' while in a relationship",
    "Never have I ever forgotten an important anniversary or birthday",
    "Never have I ever lied about my 'body count' to my partner",
    "Never have I ever told my friends intimate details my partner shared in confidence",
    "Never have I ever regretted saying 'I love you' to someone",
    "Never have I ever stayed in a relationship just because it was comfortable",
    "Never have I ever been attracted to my partner's best friend",
    "Never have I ever had second thoughts on my wedding day",
    "Never have I ever questioned if my partner is 'the one'",
    "Never have I ever checked my partner's location without telling them",
    "Never have I ever created a secret social media account",
    "Never have I ever masturbated thinking about someone who isn't my partner",
    "Never have I ever pretended to be asleep to avoid sex",
    "Never have I ever bought a gift for my partner at the last minute",
    "Never have I ever compared my relationship to someone else's and felt jealous",
    "Never have I ever thought about my ex during a special moment with my partner",
    "Never have I ever wanted to run away from my relationship"
  ],
  party: [
    "Never have I ever been kicked out of a bar or club",
    "Never have I ever woken up not knowing where I was",
    "Never have I ever blacked out from drinking",
    "Never have I ever thrown up at a party (and kept partying)",
    "Never have I ever passed out at a party",
    "Never have I ever been carried home from a party",
    "Never have I ever woken up still drunk from the night before",
    "Never have I ever done a keg stand or beer bong",
    "Never have I ever done body shots off someone",
    "Never have I ever played beer pong and lost badly",
    "Never have I ever played flip cup or rage cage",
    "Never have I ever chugged an entire drink in one go",
    "Never have I ever taken a shot of something I couldn't identify",
    "Never have I ever mixed all the drinks at a party together",
    "Never have I ever drunk dialed or texted someone I shouldn't have",
    "Never have I ever made out with a stranger at a party",
    "Never have I ever kissed more than one person in the same night",
    "Never have I ever gone home with someone I just met",
    "Never have I ever had a one-night stand from a party",
    "Never have I ever skinny dipped at a party",
    "Never have I ever been in a hot tub with people I just met",
    "Never have I ever played strip poker or strip anything",
    "Never have I ever done 7 minutes in heaven",
    "Never have I ever participated in a drinking game I didn't understand",
    "Never have I ever been the last one standing at a party",
    "Never have I ever crashed a party I wasn't invited to",
    "Never have I ever stolen alcohol from a party",
    "Never have I ever broken something at a party and not told anyone",
    "Never have I ever started a food fight",
    "Never have I ever gotten into a fight at a party",
    "Never have I ever been to a party shut down by the police",
    "Never have I ever gotten a noise complaint from my own party",
    "Never have I ever done karaoke while completely wasted",
    "Never have I ever sung on a table or bar",
    "Never have I ever crowd surfed at a concert or party",
    "Never have I ever stage dived at a concert",
    "Never have I ever been in a mosh pit",
    "Never have I ever partied for more than 24 hours straight",
    "Never have I ever gone to a rave or underground party",
    "Never have I ever been to a foam party",
    "Never have I ever been to a music festival and camped there",
    "Never have I ever partied on a boat or yacht",
    "Never have I ever partied on a rooftop",
    "Never have I ever been to a beach bonfire party",
    "Never have I ever partied in another country",
    "Never have I ever met a celebrity at a party",
    "Never have I ever gotten a tattoo or piercing while drunk",
    "Never have I ever dyed my hair at a party on a dare",
    "Never have I ever jumped into a pool fully clothed",
    "Never have I ever streaked or mooned someone at a party"
  ],
  spicy: [
    "Never have I ever sent nudes to someone",
    "Never have I ever received nudes and screenshot them",
    "Never have I ever sexted someone while in public",
    "Never have I ever had phone sex",
    "Never have I ever had video sex or FaceTime sex",
    "Never have I ever had a one-night stand",
    "Never have I ever hooked up with someone I just met",
    "Never have I ever had sex with someone whose name I didn't know",
    "Never have I ever had a friends-with-benefits situation",
    "Never have I ever hooked up with a coworker",
    "Never have I ever hooked up with my best friend",
    "Never have I ever hooked up with a friend's ex",
    "Never have I ever hooked up with an ex's friend",
    "Never have I ever had a threesome (or more)",
    "Never have I ever been in an orgy",
    "Never have I ever experimented with someone of the same sex",
    "Never have I ever hooked up with someone of a different gender than I usually date",
    "Never have I ever hooked up with someone significantly older than me",
    "Never have I ever hooked up with someone significantly younger than me",
    "Never have I ever used toys in the bedroom",
    "Never have I ever been blindfolded during sex",
    "Never have I ever used handcuffs or restraints",
    "Never have I ever tried food play during sex",
    "Never have I ever role-played in the bedroom",
    "Never have I ever dressed up in costume for sex",
    "Never have I ever watched adult content with a partner",
    "Never have I ever read erotic literature (like 50 Shades)",
    "Never have I ever had a sexual fantasy about someone in this room",
    "Never have I ever masturbated to the thought of someone I know",
    "Never have I ever had sex in a car",
    "Never have I ever had sex in a public place",
    "Never have I ever had sex in a bathroom (not at home)",
    "Never have I ever had sex at work or school",
    "Never have I ever had sex on the beach",
    "Never have I ever had sex in a pool, hot tub, or ocean",
    "Never have I ever had sex in a changing room",
    "Never have I ever had sex in an elevator",
    "Never have I ever joined the mile high club (sex on a plane)",
    "Never have I ever had sex in a movie theater",
    "Never have I ever had sex in a park or outdoors",
    "Never have I ever been caught in the act by someone",
    "Never have I ever walked in on someone having sex",
    "Never have I ever had sex while someone else was in the room (sleeping)",
    "Never have I ever had sex while on a phone call",
    "Never have I ever faked an orgasm",
    "Never have I ever had sex more than 5 times in one day",
    "Never have I ever had a quickie in a risky place",
    "Never have I ever recorded myself during sex",
    "Never have I ever sent a sex tape or video to someone",
    "Never have I ever been to a strip club",
    "Never have I ever given someone a lap dance or striptease",
    "Never have I ever received a lap dance",
    "Never have I ever gone skinny dipping with someone I was attracted to",
    "Never have I ever played strip poker or any strip game",
    "Never have I ever lied about my body count",
    "Never have I ever been to a sex shop",
    "Never have I ever bought lingerie for someone",
    "Never have I ever had sex while drunk or tipsy",
    "Never have I ever had sex while high",
    "Never have I ever regretted a hookup the next morning"
  ]
};

// Most Likely To Questions
const mltQuestions = {
  normal: [
    "Who's most likely to become famous?",
    "Who's most likely to win the lottery?",
    "Who's most likely to become a millionaire?",
    "Who's most likely to go viral on social media?",
    "Who's most likely to start their own successful business?",
    "Who's most likely to write a bestselling book?",
    "Who's most likely to win a Nobel Prize?",
    "Who's most likely to invent something revolutionary?",
    "Who's most likely to become a YouTuber or influencer?",
    "Who's most likely to star in a reality TV show?",
    "Who's most likely to become a professional athlete?",
    "Who's most likely to travel to every continent?",
    "Who's most likely to move to a different country?",
    "Who's most likely to live in a tiny house?",
    "Who's most likely to live in a mansion?",
    "Who's most likely to adopt 10 cats?",
    "Who's most likely to adopt a wild animal?",
    "Who's most likely to talk to animals like they understand?",
    "Who's most likely to survive a zombie apocalypse?",
    "Who's most likely to be the first to die in a horror movie?",
    "Who's most likely to cry during a kids' movie?",
    "Who's most likely to laugh at the wrong time?",
    "Who's most likely to accidentally send a text to the wrong person?",
    "Who's most likely to forget their own birthday?",
    "Who's most likely to sleep through an important event?",
    "Who's most likely to get lost in their own neighborhood?",
    "Who's most likely to walk into a glass door?",
    "Who's most likely to trip over nothing?",
    "Who's most likely to wave at someone who wasn't waving at them?",
    "Who's most likely to get caught talking to themselves?",
    "Who's most likely to binge-watch an entire series in one day?",
    "Who's most likely to become addicted to a mobile game?",
    "Who's most likely to check their phone every 5 minutes?",
    "Who's most likely to have 100+ unread messages?",
    "Who's most likely to post a selfie every day?",
    "Who's most likely to overshare on social media?",
    "Who's most likely to have a secret TikTok account?",
    "Who's most likely to become a meme?",
    "Who's most likely to accidentally like an old photo while stalking?",
    "Who's most likely to have the longest screen time?",
    "Who's most likely to break their phone within a week?",
    "Who's most likely to lose their phone at a party?",
    "Who's most likely to forget their password constantly?",
    "Who's most likely to leave food in the oven too long?",
    "Who's most likely to burn water while cooking?",
    "Who's most likely to become a master chef?",
    "Who's most likely to eat the same meal every day?",
    "Who's most likely to try every food trend?",
    "Who's most likely to eat dessert before dinner?",
    "Who's most likely to survive on takeout alone?",
    "Who's most likely to start a food blog?",
    "Who's most likely to become a coffee addict?",
    "Who's most likely to fall asleep anywhere?",
    "Who's most likely to stay up all night?",
    "Who's most likely to hit the snooze button 10 times?",
    "Who's most likely to take a 3-hour nap?",
    "Who's most likely to wake up and start their day at 5am?",
    "Who's most likely to be late to everything?",
    "Who's most likely to be 2 hours early?",
    "Who's most likely to forget where they parked their car?",
    "Who's most likely to get a speeding ticket?",
    "Who's most likely to road rage?",
    "Who's most likely to sing loudly in the car?",
    "Who's most likely to dance at a red light?",
    "Who's most likely to get lost using GPS?",
    "Who's most likely to run a marathon?",
    "Who's most likely to join a gym and never go?",
    "Who's most likely to become a yoga instructor?",
    "Who's most likely to break a bone doing something stupid?",
    "Who's most likely to fake an injury to get out of something?",
    "Who's most likely to learn a new language fluently?",
    "Who's most likely to become a teacher?",
    "Who's most likely to go back to school for another degree?",
    "Who's most likely to dropout and become successful?",
    "Who's most likely to marry someone they just met?",
    "Who's most likely to have a destination wedding?",
    "Who's most likely to elope?",
    "Who's most likely to be single forever?",
    "Who's most likely to have 10 kids?",
    "Who's most likely to never want kids?",
    "Who's most likely to become a strict parent?",
    "Who's most likely to spoil their kids rotten?",
    "Who's most likely to name their kid something weird?",
    "Who's most likely to win an argument with a toddler?",
    "Who's most likely to cry at their own wedding?",
    "Who's most likely to forget their wedding vows?",
    "Who's most likely to pull an all-nighter?",
    "Who's most likely to become a morning person?",
    "Who's most likely to ghost everyone and move to the woods?",
    "Who's most likely to win a game show?",
    "Who's most likely to embarrass themselves in public?",
    "Who's most likely to become internet famous overnight?",
    "Who's most likely to accidentally insult someone?",
    "Who's most likely to start a fight with a stranger online?",
    "Who's most likely to get catfished?",
    "Who's most likely to catfish someone else?",
    "Who's most likely to believe a conspiracy theory?",
    "Who's most likely to join a cult?",
    "Who's most likely to survive on a deserted island?",
    "Who's most likely to get eaten by a shark?"
  ],
  couple: [
    "Who's most likely to say 'I love you' first?",
    "Who's most likely to fall in love faster?",
    "Who's most likely to plan the perfect surprise date?",
    "Who's most likely to forget an anniversary?",
    "Who's most likely to remember every little detail about the relationship?",
    "Who's most likely to write love letters?",
    "Who's most likely to send good morning texts every day?",
    "Who's most likely to make the first move?",
    "Who's most likely to get jealous easily?",
    "Who's most likely to stalk their partner's ex?",
    "Who's most likely to flirt with others?",
    "Who's most likely to check their partner's phone?",
    "Who's most likely to start an argument over something small?",
    "Who's most likely to give the silent treatment?",
    "Who's most likely to apologize first after a fight?",
    "Who's most likely to hold a grudge?",
    "Who's most likely to cry during an argument?",
    "Who's most likely to walk out during a fight?",
    "Who's most likely to text their ex while in a relationship?",
    "Who's most likely to have a secret crush while committed?",
    "Who's most likely to get caught in a lie?",
    "Who's most likely to cheat?",
    "Who's most likely to be more romantic?",
    "Who's most likely to plan spontaneous adventures?",
    "Who's most likely to surprise their partner with gifts?",
    "Who's most likely to forget their partner's birthday?",
    "Who's most likely to cook romantic dinners?",
    "Who's most likely to burn the house down while cooking?",
    "Who's most likely to fall asleep during a movie night?",
    "Who's most likely to pick the movie every time?",
    "Who's most likely to hog the blankets at night?",
    "Who's most likely to steal all the pillows?",
    "Who's most likely to be the big spoon?",
    "Who's most likely to snore louder?",
    "Who's most likely to talk in their sleep?",
    "Who's most likely to wake up grumpy?",
    "Who's most likely to be a morning person?",
    "Who's most likely to hit the snooze button repeatedly?",
    "Who's most likely to wake up their partner accidentally?",
    "Who's most likely to make breakfast in bed?",
    "Who's most likely to take longer getting ready?",
    "Who's most likely to hog the bathroom?",
    "Who's most likely to leave their clothes all over the floor?",
    "Who's most likely to do all the cleaning?",
    "Who's most likely to do all the laundry?",
    "Who's most likely to forget to do the dishes?",
    "Who's most likely to be messier?",
    "Who's most likely to organize everything?",
    "Who's most likely to pay all the bills?",
    "Who's most likely to overspend on shopping?",
    "Who's most likely to save money?",
    "Who's most likely to plan all the vacations?",
    "Who's most likely to get lost on vacation?",
    "Who's most likely to overpack for a trip?",
    "Who's most likely to forget their passport?",
    "Who's most likely to want to stay in bed all day?",
    "Who's most likely to initiate intimacy more often?",
    "Who's most likely to want to cuddle all the time?",
    "Who's most likely to fall asleep after sex?",
    "Who's most likely to try new things in bed?",
    "Who's most likely to be shy in the bedroom?",
    "Who's most likely to take charge in the bedroom?",
    "Who's most likely to send spicy texts?",
    "Who's most likely to initiate shower sex?",
    "Who's most likely to want kids first?",
    "Who's most likely to want more kids?",
    "Who's most likely to never want kids?",
    "Who's most likely to be the stricter parent?",
    "Who's most likely to spoil the kids?",
    "Who's most likely to embarrass their kids in public?",
    "Who's most likely to forget to pick up the kids?",
    "Who's most likely to let the kids stay up past bedtime?",
    "Who's most likely to be the fun parent?",
    "Who's most likely to cry at their child's graduation?",
    "Who's most likely to check their phone more during dates?",
    "Who's most likely to post couple photos constantly?",
    "Who's most likely to overshare on social media?",
    "Who's most likely to keep the relationship private?",
    "Who's most likely to get a couple's tattoo?",
    "Who's most likely to want matching outfits?",
    "Who's most likely to sing love songs randomly?",
    "Who's most likely to dance in the kitchen?",
    "Who's most likely to give better massages?",
    "Who's most likely to fall asleep first during a conversation?",
    "Who's most likely to talk more in the relationship?",
    "Who's most likely to bottle up their feelings?",
    "Who's most likely to cry during romantic movies?",
    "Who's most likely to plan a surprise proposal?",
    "Who's most likely to cry at their own wedding?",
    "Who's most likely to forget their wedding vows?",
    "Who's most likely to lose their wedding ring?",
    "Who's most likely to suggest marriage counseling?",
    "Who's most likely to complain about their partner to friends?",
    "Who's most likely to defend their partner no matter what?",
    "Who's most likely to embarrass their partner in public?",
    "Who's most likely to make their partner laugh?",
    "Who's most likely to give the best compliments?",
    "Who's most likely to remember relationship milestones?",
    "Who's most likely to keep secrets from their partner?",
    "Who's most likely to get paranoid about nothing?",
    "Who's most likely to need constant reassurance?"
  ],
  party: [
    "Who's most likely to be the life of the party?",
    "Who's most likely to arrive first and leave last?",
    "Who's most likely to show up fashionably late?",
    "Who's most likely to pregame too hard?",
    "Who's most likely to black out at the party?",
    "Who's most likely to pass out first?",
    "Who's most likely to be the last one standing?",
    "Who's most likely to throw up at the party?",
    "Who's most likely to throw up and keep drinking?",
    "Who's most likely to wake up not knowing where they are?",
    "Who's most likely to wake up still drunk?",
    "Who's most likely to get kicked out of a party?",
    "Who's most likely to get kicked out of a bar or club?",
    "Who's most likely to get into a fight at a party?",
    "Who's most likely to break something at a party?",
    "Who's most likely to steal something from the party?",
    "Who's most likely to crash a party uninvited?",
    "Who's most likely to bring strangers to the party?",
    "Who's most likely to lose their phone at a party?",
    "Who's most likely to lose their wallet or keys?",
    "Who's most likely to forget where they parked?",
    "Who's most likely to get abandoned by their friends?",
    "Who's most likely to abandon their friends for someone hot?",
    "Who's most likely to drunk dial their ex?",
    "Who's most likely to drunk text someone embarrassing?",
    "Who's most likely to post drunk stories on social media?",
    "Who's most likely to delete their drunk posts the next morning?",
    "Who's most likely to dance on a table or bar?",
    "Who's most likely to start a dance circle?",
    "Who's most likely to twerk in public?",
    "Who's most likely to do the worm?",
    "Who's most likely to request the same song 5 times?",
    "Who's most likely to start karaoke?",
    "Who's most likely to sing karaoke terribly but confidently?",
    "Who's most likely to rap battle someone?",
    "Who's most likely to be the DJ?",
    "Who's most likely to complain about the music?",
    "Who's most likely to start a conga line?",
    "Who's most likely to organize a group shot?",
    "Who's most likely to chug an entire drink at once?",
    "Who's most likely to do a keg stand?",
    "Who's most likely to do a beer bong?",
    "Who's most likely to do body shots?",
    "Who's most likely to mix weird drinks together?",
    "Who's most likely to drink straight from the bottle?",
    "Who's most likely to win at beer pong?",
    "Who's most likely to flip a table during flip cup?",
    "Who's most likely to dominate at drinking games?",
    "Who's most likely to make up their own drinking game?",
    "Who's most likely to get peer pressured into shots?",
    "Who's most likely to peer pressure others into shots?",
    "Who's most likely to buy drinks for everyone?",
    "Who's most likely to mooch drinks off others?",
    "Who's most likely to make out with a stranger?",
    "Who's most likely to kiss multiple people in one night?",
    "Who's most likely to hook up with someone at the party?",
    "Who's most likely to go home with a stranger?",
    "Who's most likely to get someone's number?",
    "Who's most likely to exchange numbers and never text?",
    "Who's most likely to hit on the bartender?",
    "Who's most likely to flirt with everyone?",
    "Who's most likely to get caught making out in public?",
    "Who's most likely to take someone to the bathroom?",
    "Who's most likely to have a one-night stand from the party?",
    "Who's most likely to skinny dip at the party?",
    "Who's most likely to streak across the party?",
    "Who's most likely to moon someone?",
    "Who's most likely to jump into a pool fully clothed?",
    "Who's most likely to get in a hot tub with strangers?",
    "Who's most likely to start a food fight?",
    "Who's most likely to order pizza at 3am?",
    "Who's most likely to eat food off the floor?",
    "Who's most likely to get a drunk tattoo?",
    "Who's most likely to get a drunk piercing?",
    "Who's most likely to dye their hair while drunk?",
    "Who's most likely to make a bad decision they'll regret?",
    "Who's most likely to not remember the night before?",
    "Who's most likely to need to be carried home?",
    "Who's most likely to fall asleep in an Uber?",
    "Who's most likely to get escorted out by security?",
    "Who's most likely to argue with a bouncer?",
    "Who's most likely to sneak into VIP?",
    "Who's most likely to befriend everyone at the party?",
    "Who's most likely to start deep conversations while drunk?",
    "Who's most likely to cry at the party?",
    "Who's most likely to become best friends with a stranger?",
    "Who's most likely to give motivational speeches while drunk?",
    "Who's most likely to film everything on their phone?",
    "Who's most likely to lose their shoes?",
    "Who's most likely to wear the most outrageous outfit?",
    "Who's most likely to show up in pajamas?",
    "Who's most likely to bring a +1 nobody knows?",
    "Who's most likely to get into an argument with their partner?",
    "Who's most likely to get too competitive during games?",
    "Who's most likely to start drama?",
    "Who's most likely to be the party peacemaker?",
    "Who's most likely to clean up after everyone?",
    "Who's most likely to host the wildest after-party?",
    "Who's most likely to suggest going to another party after?"
  ],
  spicy: [
    "Who's most likely to send nudes to someone?",
    "Who's most likely to receive nudes and screenshot them?",
    "Who's most likely to sext multiple people at once?",
    "Who's most likely to have phone sex?",
    "Who's most likely to have video sex?",
    "Who's most likely to have a one-night stand?",
    "Who's most likely to have the highest body count?",
    "Who's most likely to have sex with someone whose name they don't know?",
    "Who's most likely to hook up with someone they just met?",
    "Who's most likely to have a friends-with-benefits arrangement?",
    "Who's most likely to hook up with their best friend?",
    "Who's most likely to hook up with a coworker?",
    "Who's most likely to hook up with their ex again?",
    "Who's most likely to hook up with a friend's ex?",
    "Who's most likely to cheat in a relationship?",
    "Who's most likely to be in an open relationship?",
    "Who's most likely to have a threesome?",
    "Who's most likely to have an orgy?",
    "Who's most likely to experiment with the same sex?",
    "Who's most likely to hook up with someone significantly older?",
    "Who's most likely to hook up with someone significantly younger?",
    "Who's most likely to have sex on the first date?",
    "Who's most likely to make the first move?",
    "Who's most likely to get nervous before sex?",
    "Who's most likely to be shy in the bedroom?",
    "Who's most likely to take control in bed?",
    "Who's most likely to be dominant in the bedroom?",
    "Who's most likely to be submissive in the bedroom?",
    "Who's most likely to try BDSM?",
    "Who's most likely to use handcuffs or restraints?",
    "Who's most likely to be blindfolded during sex?",
    "Who's most likely to use toys in the bedroom?",
    "Who's most likely to try role-playing?",
    "Who's most likely to dress up in costume for sex?",
    "Who's most likely to try food play?",
    "Who's most likely to give a striptease?",
    "Who's most likely to receive a striptease?",
    "Who's most likely to give a lap dance?",
    "Who's most likely to watch adult content?",
    "Who's most likely to watch adult content with a partner?",
    "Who's most likely to read erotic novels like 50 Shades?",
    "Who's most likely to have a wild sexual fantasy?",
    "Who's most likely to act out their fantasy?",
    "Who's most likely to be loud in bed?",
    "Who's most likely to be quiet in bed?",
    "Who's most likely to fake an orgasm?",
    "Who's most likely to have multiple orgasms?",
    "Who's most likely to have sex more than 5 times in one day?",
    "Who's most likely to try a new position they saw online?",
    "Who's most likely to suggest trying something new in bed?",
    "Who's most likely to have morning sex?",
    "Who's most likely to have a quickie in public?",
    "Who's most likely to join the mile high club?",
    "Who's most likely to have sex in a car?",
    "Who's most likely to have sex in a public bathroom?",
    "Who's most likely to have sex at work or school?",
    "Who's most likely to have sex on the beach?",
    "Who's most likely to have sex in a pool or hot tub?",
    "Who's most likely to have sex in a changing room?",
    "Who's most likely to have sex in an elevator?",
    "Who's most likely to have sex in a movie theater?",
    "Who's most likely to have sex in a park?",
    "Who's most likely to get caught having sex?",
    "Who's most likely to walk in on someone having sex?",
    "Who's most likely to have sex while someone else is in the room?",
    "Who's most likely to have shower or bath sex?",
    "Who's most likely to record themselves during sex?",
    "Who's most likely to send a sex tape to someone?",
    "Who's most likely to have their nudes leaked?",
    "Who's most likely to go to a strip club?",
    "Who's most likely to work at a strip club?",
    "Who's most likely to get a private dance at a strip club?",
    "Who's most likely to go to a sex shop?",
    "Who's most likely to buy lingerie for someone?",
    "Who's most likely to wear lingerie?",
    "Who's most likely to sleep naked?",
    "Who's most likely to send a risky text?",
    "Who's most likely to flirt with someone taken?",
    "Who's most likely to be a homewrecker?",
    "Who's most likely to have a secret crush on someone in the room?",
    "Who's most likely to fantasize about someone in this room?",
    "Who's most likely to have hooked up with someone in this room?",
    "Who's most likely to hook up with someone in this room tonight?",
    "Who's most likely to have a hickey right now?",
    "Who's most likely to give someone a hickey?",
    "Who's most likely to leave scratches on someone's back?",
    "Who's most likely to pull hair during sex?",
    "Who's most likely to bite during sex?",
    "Who's most likely to talk dirty in bed?",
    "Who's most likely to moan the loudest?",
    "Who's most likely to have sex while drunk?",
    "Who's most likely to have sex while high?",
    "Who's most likely to regret a hookup the next morning?",
    "Who's most likely to do a walk of shame?",
    "Who's most likely to have a secret OnlyFans?",
    "Who's most likely to have a sugar daddy or sugar mama?",
    "Who's most likely to be a sugar daddy or sugar mama?",
    "Who's most likely to pay for sex?",
    "Who's most likely to get paid for sex?",
    "Who's most likely to slide into someone's DMs?"
  ]
};

// Finish the Sentence Prompts
const finishSentence = {
  normal: [
    "The best thing about my day was...",
    "If I could have any superpower, it would be...",
    "My favorite memory is...",
    "The thing that makes me happiest is...",
    "If I won the lottery, I would...",
    "My dream job would be...",
    "The person I admire most is...",
    "If I could travel anywhere, I'd go to...",
    "My biggest fear is...",
    "The best advice I ever received was...",
    "If I could meet anyone, it would be...",
    "My hidden talent is...",
    "The thing I'm most proud of is...",
    "If I could change one thing about the world...",
    "My perfect day would include...",
    "The song that describes my life is...",
    "If I could learn anything instantly...",
    "My biggest regret is...",
    "The thing that motivates me most is...",
    "If I had a time machine, I would...",
    "My guilty pleasure is...",
    "I'm secretly really good at...",
    "The weirdest thing about me is...",
    "I'm most embarrassed by...",
    "My comfort food is...",
    "I always cry when...",
    "I laugh the hardest when...",
    "My dream vacation includes...",
    "The one thing I can't live without is...",
    "My biggest achievement is...",
    "I wish I could tell my younger self...",
    "My favorite childhood memory is...",
    "The best compliment I ever received was...",
    "I'm most grateful for...",
    "My morning routine involves...",
    "My nighttime ritual is...",
    "The most spontaneous thing I ever did was...",
    "I feel most alive when...",
    "My bucket list includes...",
    "The best gift I ever received was...",
    "I spend too much time...",
    "I don't spend enough time...",
    "My perfect weekend would be...",
    "The thing that annoys me most is...",
    "I get nervous when...",
    "My favorite season is... because",
    "The worst date I ever had was...",
    "My go-to karaoke song is...",
    "I binge-watch...",
    "My celebrity crush is...",
    "If I could be any animal, I'd be...",
    "The app I use most is...",
    "My phone background is...",
    "I waste too much money on...",
    "The last thing I Googled was...",
    "My unpopular opinion is...",
    "I judge people who...",
    "I pretend to like...",
    "I'll never understand why people...",
    "The food I hate most is...",
    "My secret obsession is...",
    "I'm weirdly competitive about...",
    "I collect...",
    "My most embarrassing moment was...",
    "The lie I tell most often is...",
    "I'm afraid to admit that...",
    "The one thing I'd never do is...",
    "My strangest talent is...",
    "I'm known for...",
    "People are surprised when they learn...",
    "My ideal roommate would...",
    "The worst advice I ever got was...",
    "I'm addicted to...",
    "My biggest pet peeve is...",
    "I panic when...",
    "The trend I don't understand is...",
    "My most used emoji is... because",
    "The song stuck in my head is...",
    "I immediately swipe left when...",
    "My red flag is...",
    "My green flag is...",
    "The thing I'm working on improving is...",
    "Five years from now, I hope to be...",
    "My dream car is...",
    "If I wrote a book, it would be about...",
    "The person who knows me best would say I'm...",
    "I feel most confident when...",
    "My spirit animal is...",
    "The best purchase I ever made was...",
    "I wish I had more time for...",
    "My nickname is... and it came from",
    "The compliment I get most often is...",
    "I should probably stop...",
    "My New Year's resolution is always...",
    "The last time I laughed until I cried was...",
    "My worst habit is...",
    "My best quality is...",
    "If I could master one skill overnight, it would be..."
  ],
  couple: [
    "The moment I knew I loved you was...",
    "My favorite thing about you is...",
    "Our best date was when we...",
    "I feel most loved when you...",
    "Our relationship is special because...",
    "I knew you were the one when...",
    "The thing that attracted me to you first was...",
    "Our future together will include...",
    "You make me laugh when...",
    "I appreciate you most for...",
    "Our song should be...",
    "The best gift you ever gave me was...",
    "I love it when you...",
    "We're perfect together because...",
    "My favorite memory of us is...",
    "You're different from anyone else because...",
    "I want to grow old with you because...",
    "The thing I want to do with you most is...",
    "You inspire me to...",
    "Our love story is...",
    "The first thing I noticed about you was...",
    "I love the way you...",
    "My favorite thing to do with you is...",
    "You make me feel...",
    "I fell for you when...",
    "The thing that surprised me most about you is...",
    "Our first kiss was...",
    "I love your...",
    "You're amazing at...",
    "Our inside joke is...",
    "The cutest thing you do is...",
    "I love when we...",
    "You're perfect for me because...",
    "My favorite part of the day with you is...",
    "I can't wait to... with you",
    "You taught me...",
    "The best part of being with you is...",
    "When I'm with you, I feel...",
    "Our relationship in three words is...",
    "You complete me by...",
    "I admire how you...",
    "The thing I want to thank you for is...",
    "Our couple goal is...",
    "You smell like...",
    "I love watching you...",
    "The sexiest thing about you is...",
    "You turn me on when...",
    "Our most romantic moment was...",
    "I dream about us...",
    "You're the first person I want to tell when...",
    "Our secret is...",
    "The thing we should do more of is...",
    "You make me a better person by...",
    "I'm sorry for...",
    "I promise to...",
    "Our favorite thing to do together is...",
    "You light up when...",
    "I could listen to you talk about... forever",
    "The thing I want to improve in our relationship is...",
    "You challenge me to...",
    "Our weirdest date was...",
    "I love your laugh when...",
    "You're most attractive when...",
    "I want to travel with you to...",
    "Our wedding will be...",
    "You remind me of...",
    "The thing I never told you is...",
    "Our first... was",
    "You look best in...",
    "I get jealous when...",
    "You comfort me by...",
    "Our anniversary should be celebrated with...",
    "The thing I love about your family is...",
    "You've changed me by...",
    "Our biggest inside joke is...",
    "I love how you say...",
    "You're most beautiful when...",
    "The thing I want to experience with you is...",
    "You support me by...",
    "Our favorite place is...",
    "You're passionate about... and I love that",
    "The way you... drives me crazy",
    "I love your hands when...",
    "You understand me when...",
    "Our song is... because",
    "The thing we argue about most is...",
    "You make me smile when...",
    "I love your voice when...",
    "You're irresistible when...",
    "The best adventure we had was...",
    "You're strong when..."
  ],
  party: [
    "The craziest party I've been to was...",
    "My go-to dance move is...",
    "The best party trick I know is...",
    "I'm the life of the party when I...",
    "My favorite drinking game is...",
    "The wildest thing I've done at a party is...",
    "My party anthem is...",
    "I always end up... at parties",
    "The best party I ever threw was...",
    "My drunk personality is...",
    "I once got kicked out of a party for...",
    "My signature party outfit includes...",
    "The most embarrassing party moment was...",
    "I'm known at parties for...",
    "My pre-party ritual is...",
    "The best party food is...",
    "I can't party without...",
    "My party alter ego is...",
    "The last time I partied too hard...",
    "My favorite party memory is...",
    "The song that gets me on the dance floor is...",
    "My drunk text usually says...",
    "I start dancing when...",
    "My favorite shot is...",
    "The worst party disaster was...",
    "I'm the type to... at parties",
    "My karaoke go-to is...",
    "The best party game is...",
    "I get kicked out when I...",
    "My party superpower is...",
    "The drink that gets me wild is...",
    "I always lose... at parties",
    "My party playlist starts with...",
    "The party snack I devour is...",
    "I'm dancing on tables when...",
    "My pre-game drink is...",
    "The party I'll never forget is...",
    "I make friends at parties by...",
    "My signature party entrance is...",
    "The party theme I'd throw is...",
    "I always end up talking to... at parties",
    "My drunk confession is usually...",
    "The craziest dare I accepted was...",
    "My party foul is...",
    "I start the party by...",
    "My hangover cure is...",
    "The party I regret is...",
    "I'm the friend who... at parties",
    "My party outfit always includes...",
    "The drink I can't say no to is...",
    "I know the party is good when...",
    "My dance battle move is...",
    "The party snack I bring is...",
    "I leave parties when...",
    "My favorite party location is...",
    "I always steal... from parties",
    "The party game I dominate is...",
    "My drunk food order is...",
    "The party tradition I love is...",
    "I take shots when...",
    "My party energy peaks at...",
    "The wildest party story I have is...",
    "I pregame with...",
    "My party mood is...",
    "The drink I'll never have again is...",
    "I start singing when...",
    "My go-to party conversation is...",
    "The party app I can't live without is...",
    "I know I'm too drunk when...",
    "My party makeup includes...",
    "The party mistake I always make is...",
    "I meet people at parties by...",
    "My favorite party vibe is...",
    "The craziest party bet I won was...",
    "I get hype when the DJ plays...",
    "My party safety net is...",
    "The party I almost died at was...",
    "I always bring... to parties",
    "My drunk self thinks...",
    "The party move I regret is...",
    "I'm ready to leave when...",
    "My ideal party crew includes...",
    "The party I'll never live down is...",
    "I take party pictures when..."
  ],
  spicy: [
    "My biggest turn-on is...",
    "The sexiest thing someone can do is...",
    "My wildest fantasy is...",
    "I'm most attracted to...",
    "The hottest place I've ever... is",
    "My secret desire is...",
    "I feel sexiest when...",
    "The most romantic thing I've done is...",
    "My ideal night of passion includes...",
    "The thing that drives me wild is...",
    "I've always wanted to try...",
    "My favorite position is...",
    "The best kiss I ever had was...",
    "I'm turned on by...",
    "My naughtiest thought is...",
    "The most adventurous place I've been intimate is...",
    "I love it when someone...",
    "My biggest kink is...",
    "The sexiest outfit is...",
    "I can't resist...",
    "My body count is...",
    "The wildest thing I've done in bed is...",
    "I'm most confident in bed when...",
    "My favorite type of kiss is...",
    "I get turned on when someone touches my...",
    "The riskiest place I've hooked up is...",
    "My go-to move is...",
    "I love when someone whispers...",
    "The sexiest body part is...",
    "I'm submissive when...",
    "I'm dominant when...",
    "My guilty pleasure fantasy is...",
    "The hottest text I ever received was...",
    "I'm attracted to someone who...",
    "My favorite time of day for... is",
    "The thing I want to try in bed is...",
    "I feel most desired when...",
    "My biggest bedroom mistake was...",
    "I love the smell of...",
    "The sexiest accent is...",
    "I'm turned off by...",
    "My ideal foreplay includes...",
    "The hottest outfit on someone is...",
    "I fantasize about...",
    "The best compliment in bed is...",
    "I love when someone...",
    "My secret weapon is...",
    "The thing that makes me weak is...",
    "I'm most attracted to... features",
    "My biggest bedroom rule is...",
    "I love experimenting with...",
    "The sexiest sound is...",
    "I'm turned on by someone who...",
    "My favorite way to tease is...",
    "The hottest thing someone's said to me is...",
    "I feel sexy when I wear...",
    "My bedroom playlist includes...",
    "The thing I'm shy about is...",
    "I love when someone looks at me...",
    "My secret talent is...",
    "The sexiest food is...",
    "I'm most confident when...",
    "My ideal partner would...",
    "The thing I want whispered to me is...",
    "I love the taste of...",
    "My favorite sensation is...",
    "The hottest scenario is...",
    "I get jealous when...",
    "My biggest turn-off is...",
    "I love being touched...",
    "The sexiest thing to wear to bed is...",
    "My fantasy involves...",
    "I'm most attracted to... personality",
    "The thing I want to be told is...",
    "My favorite way to flirt is...",
    "The hottest movie scene is...",
    "I love when the mood is...",
    "My secret fetish is...",
    "The sexiest profession is...",
    "I fantasize about someone who...",
    "The thing that makes me blush is..."
  ]
};

// Would You Rather Questions
const wouldYouRather = {
  normal: [
    "Would you rather have the ability to fly OR be invisible?",
    "Would you rather live forever OR have unlimited money?",
    "Would you rather be famous OR be the best friend of someone famous?",
    "Would you rather lose all your money OR lose all your photos?",
    "Would you rather be able to speak every language OR play every instrument?",
    "Would you rather live in the past OR the future?",
    "Would you rather have no internet OR no phone?",
    "Would you rather be too hot OR too cold?",
    "Would you rather never eat your favorite food again OR only eat your favorite food?",
    "Would you rather have a rewind button OR a pause button for your life?",
    "Would you rather be stuck on a broken ski lift OR in a broken elevator?",
    "Would you rather have a personal chef OR a personal driver?",
    "Would you rather be able to read minds OR see the future?",
    "Would you rather have unlimited battery life on all devices OR free WiFi everywhere?",
    "Would you rather never have to sleep OR never have to eat?",
    "Would you rather be the funniest person OR the smartest person?",
    "Would you rather live without music OR without movies?",
    "Would you rather have a photographic memory OR an IQ of 200?",
    "Would you rather be able to control fire OR water?",
    "Would you rather time travel to the past OR the future?",
    "Would you rather never age physically OR never age mentally?",
    "Would you rather know when you'll die OR how you'll die?",
    "Would you rather be able to teleport OR read minds?",
    "Would you rather always be 10 minutes late OR 20 minutes early?",
    "Would you rather lose your sense of taste OR smell?",
    "Would you rather have a dog OR a cat?",
    "Would you rather be stuck in traffic for 2 hours OR have a 2-hour layover?",
    "Would you rather have unlimited first-class flights OR never have to pay for food?",
    "Would you rather live without AC OR without heating?",
    "Would you rather give up social media OR Netflix?",
    "Would you rather always have wet socks OR a pebble in your shoe?",
    "Would you rather fight 100 duck-sized horses OR one horse-sized duck?",
    "Would you rather have a million dollars now OR $5,000 a month for life?",
    "Would you rather be the funniest person in the room OR the smartest?",
    "Would you rather never wear shoes OR never wear pants?",
    "Would you rather have to sing everything OR dance everywhere?",
    "Would you rather have a third arm OR a third eye?",
    "Would you rather be able to talk to animals OR speak every human language?",
    "Would you rather have free Starbucks for life OR free gas for life?",
    "Would you rather always have to tell the truth OR always have to lie?",
    "Would you rather be stuck on an island alone OR with someone you hate?",
    "Would you rather have your dream job with terrible pay OR a boring job with amazing pay?",
    "Would you rather live in a city OR in the countryside?",
    "Would you rather never use social media again OR never watch TV/movies again?",
    "Would you rather have a photographic memory OR an IQ of 200?",
    "Would you rather be famous on TikTok OR YouTube?",
    "Would you rather time travel to the past and meet your ancestors OR to the future and meet your descendants?",
    "Would you rather have universal respect OR unlimited power?",
    "Would you rather be the best player on a losing team OR the worst player on a winning team?",
    "Would you rather have to wear clown makeup every day OR a clown wig?",
    "Would you rather lose the ability to read OR lose the ability to speak?",
    "Would you rather be trapped in a romantic comedy with your enemies OR a horror movie with your friends?",
    "Would you rather have Beyoncé's talent OR Bill Gates' money?",
    "Would you rather sneeze every time you orgasm OR orgasm every time you sneeze?",
    "Would you rather never be able to eat warm food OR never be able to eat cold food?",
    "Would you rather have a rewind button for your life OR a pause button?",
    "Would you rather always have to enter rooms by announcing yourself OR always have to leave by doing a cartwheel?",
    "Would you rather have a private jet OR a private island?",
    "Would you rather never have to work again OR never have to sleep again?",
    "Would you rather be able to control the weather OR talk to animals?",
    "Would you rather have X-ray vision OR super hearing?",
    "Would you rather be forced to eat only spicy food OR only bland food?",
    "Would you rather have a permanent unibrow OR no eyebrows at all?",
    "Would you rather be 3 feet tall OR 8 feet tall?",
    "Would you rather sweat mayo OR have to eat a toenail in every meal?",
    "Would you rather live in a world with superheroes OR magic?",
    "Would you rather have hands for feet OR feet for hands?",
    "Would you rather have unlimited sushi for life OR unlimited tacos for life?",
    "Would you rather be able to breathe underwater OR fly through the sky?",
    "Would you rather have to wear sunglasses indoors OR flip-flops in the snow?",
    "Would you rather lose all your teeth OR all your hair?",
    "Would you rather be famous but hated OR unknown but loved?",
    "Would you rather have the ability to change the past OR see into the future?",
    "Would you rather be the richest person in the world OR the most attractive?",
    "Would you rather never feel physical pain OR never feel emotional pain?",
    "Would you rather have a horn OR a tail?",
    "Would you rather be a reverse centaur OR a reverse mermaid?",
    "Would you rather have taste buds on your fingers OR your toes?",
    "Would you rather have unlimited pizza OR unlimited ice cream?",
    "Would you rather be invisible OR be able to fly?",
    "Would you rather live without hot water OR air conditioning?",
    "Would you rather be a famous director OR a famous actor?",
    "Would you rather always be slightly too hot OR slightly too cold?",
    "Would you rather have a giant mansion in a bad neighborhood OR a tiny apartment in a great neighborhood?",
    "Would you rather be incredibly intelligent but have no friends OR be average intelligence with lots of friends?",
    "Would you rather have the power of super strength OR super speed?",
    "Would you rather be able to freeze time OR rewind time?",
    "Would you rather have your life be a musical OR a sitcom?",
    "Would you rather have a personal masseuse OR a personal stylist?",
    "Would you rather have an extra hour every day OR an extra $1,000 every month?",
    "Would you rather be the person who flips the switch during executions OR the judge who decides who should be executed?",
    "Would you rather have unlimited respect OR unlimited power?",
    "Would you rather have a pause button OR a fast forward button for life?",
    "Would you rather be able to eat anything without gaining weight OR never need to sleep?",
    "Would you rather be stuck in a zombie apocalypse OR an alien invasion?",
    "Would you rather have a constantly runny nose OR constantly itchy eyes?",
    "Would you rather live in a world without problems OR a world where you rule?",
    "Would you rather have free WiFi wherever you go OR have free coffee wherever you go?",
    "Would you rather be the star player on a losing team OR a benchwarmer on a championship team?"
  ],
  couple: [
    "Would you rather have a romantic dinner at home OR at a fancy restaurant?",
    "Would you rather receive flowers OR chocolates?",
    "Would you rather have a beach vacation OR a mountain getaway?",
    "Would you rather have a big wedding OR elope?",
    "Would you rather your partner be funny OR romantic?",
    "Would you rather have a night out OR a cozy night in?",
    "Would you rather receive a love letter OR a surprise gift?",
    "Would you rather have matching tattoos OR matching outfits?",
    "Would you rather dance in the rain OR watch the sunset together?",
    "Would you rather have breakfast in bed OR a midnight snack together?",
    "Would you rather go on a road trip OR fly first class?",
    "Would you rather have a surprise party OR a surprise trip?",
    "Would you rather cuddle OR hold hands?",
    "Would you rather have a pet together OR a plant together?",
    "Would you rather celebrate anniversaries big OR keep them intimate?",
    "Would you rather have date night every week OR one amazing date per month?",
    "Would you rather have your partner cook for you OR take you out?",
    "Would you rather have a song dedicated to you OR a poem written for you?",
    "Would you rather have a couples massage OR a couples workout?",
    "Would you rather have matching rings OR matching bracelets?",
    "Would you rather your partner surprise you with breakfast OR with flowers?",
    "Would you rather spend a weekend in Paris OR Tokyo with your partner?",
    "Would you rather have your partner's family love you OR your family love them?",
    "Would you rather know your partner's passwords OR have them know yours?",
    "Would you rather your partner be a morning person OR a night owl like you?",
    "Would you rather receive daily texts OR nightly calls?",
    "Would you rather have date night at home OR try a new restaurant weekly?",
    "Would you rather your partner plan everything OR go with the flow?",
    "Would you rather have a long engagement OR a short engagement?",
    "Would you rather your partner be the big spoon OR little spoon?",
    "Would you rather share a bank account OR keep finances separate?",
    "Would you rather live in your partner's hometown OR yours?",
    "Would you rather have a small intimate wedding OR a huge celebration?",
    "Would you rather honeymoon in Europe OR a tropical island?",
    "Would you rather have a joint social media account OR keep them separate?",
    "Would you rather have kids right away OR wait 5 years?",
    "Would you rather your partner be an amazing cook OR an amazing cleaner?",
    "Would you rather have a fancy engagement OR a surprise proposal?",
    "Would you rather your partner be wildly romantic OR super practical?",
    "Would you rather celebrate birthdays big OR keep them lowkey?",
    "Would you rather have your partner massage your feet OR your back?",
    "Would you rather binge-watch shows together OR read books separately?",
    "Would you rather have your partner choose your outfits OR your meals?",
    "Would you rather have deep conversations daily OR comfortable silence?",
    "Would you rather vacation with your partner's friends OR yours?",
    "Would you rather have a partner who's always early OR always late?",
    "Would you rather your partner be a great listener OR a great advice-giver?",
    "Would you rather have date nights on Friday OR Sunday?",
    "Would you rather your partner serenade you OR write you poetry?",
    "Would you rather have your partner be jealous OR completely unbothered?"
  ],
  party: [
    "Would you rather host the party OR attend the party?",
    "Would you rather drink beer OR cocktails?",
    "Would you rather party all night OR sleep all day?",
    "Would you rather dance on a table OR sing karaoke?",
    "Would you rather have a house party OR go to a club?",
    "Would you rather be the DJ OR the bartender?",
    "Would you rather play drinking games OR beer pong?",
    "Would you rather have a pool party OR a beach party?",
    "Would you rather party with 10 close friends OR 100 strangers?",
    "Would you rather have a themed party OR a casual party?",
    "Would you rather party indoors OR outdoors?",
    "Would you rather have live music OR a DJ?",
    "Would you rather have a bonfire OR a house party?",
    "Would you rather party in Vegas OR Ibiza?",
    "Would you rather have unlimited drinks OR unlimited food at a party?",
    "Would you rather be the first to arrive OR the last to leave?",
    "Would you rather have a costume party OR a formal party?",
    "Would you rather party on a boat OR in a mansion?",
    "Would you rather have a surprise party thrown for you OR throw one for someone else?",
    "Would you rather party every weekend OR once a month but epic?",
    "Would you rather take shots OR sip cocktails?",
    "Would you rather party in Miami OR Los Angeles?",
    "Would you rather be drunk at a party OR be the only sober one?",
    "Would you rather have a rooftop party OR a basement party?",
    "Would you rather party with celebrities OR your best friends?",
    "Would you rather have a silent disco OR a regular party?",
    "Would you rather party at a festival OR a club?",
    "Would you rather have a 90s party OR a 2000s party?",
    "Would you rather have a pajama party OR a black-tie party?",
    "Would you rather have a karaoke party OR a dance party?",
    "Would you rather party in a penthouse OR on a yacht?",
    "Would you rather have an open bar OR a buffet?",
    "Would you rather party until 2am OR until sunrise?",
    "Would you rather have a surprise flash mob at your party OR a celebrity appearance?",
    "Would you rather take group shots OR individual shots?",
    "Would you rather have a glow party OR a pool party?",
    "Would you rather party in New York OR Tokyo?",
    "Would you rather have a wild bachelorette party OR a chill one?",
    "Would you rather have a foam party OR a paint party?",
    "Would you rather be the one who blacks out OR the one taking care of everyone?",
    "Would you rather have unlimited champagne OR unlimited tequila?",
    "Would you rather party at Coachella OR Tomorrowland?",
    "Would you rather have a masquerade party OR a Hawaiian luau?",
    "Would you rather have a pre-game at your place OR skip straight to the party?",
    "Would you rather dance all night OR socialize all night?",
    "Would you rather have a party with a photobooth OR a videographer?",
    "Would you rather party in the city OR in the mountains?",
    "Would you rather have a retro arcade party OR a casino night?",
    "Would you rather be the designated driver OR take an Uber?",
    "Would you rather have a daytime pool party OR a nighttime club party?"
  ],
  spicy: [
    "Would you rather make out in public OR in private?",
    "Would you rather send a flirty text OR a flirty photo?",
    "Would you rather have morning intimacy OR night intimacy?",
    "Would you rather be dominant OR submissive?",
    "Would you rather have the lights on OR lights off?",
    "Would you rather have a one-night stand with a 10 OR a relationship with a 7?",
    "Would you rather have passionate OR romantic intimacy?",
    "Would you rather use handcuffs OR blindfolds?",
    "Would you rather have a quickie OR take your time?",
    "Would you rather be on top OR on bottom?",
    "Would you rather have shower intimacy OR bedroom intimacy?",
    "Would you rather watch OR be watched?",
    "Would you rather have a friends-with-benefits OR a committed relationship?",
    "Would you rather sext OR phone intimacy?",
    "Would you rather role-play OR keep it real?",
    "Would you rather have intimacy in a car OR in nature?",
    "Would you rather give OR receive?",
    "Would you rather have a threesome OR watch your partner with someone else?",
    "Would you rather have rough OR gentle intimacy?",
    "Would you rather experiment with toys OR positions?",
    "Would you rather send nudes OR receive nudes?",
    "Would you rather hook up with your ex OR your best friend's ex?",
    "Would you rather have loud OR quiet intimacy?",
    "Would you rather try food play OR ice play?",
    "Would you rather have sex in a public bathroom OR a changing room?",
    "Would you rather be tied up OR tie someone up?",
    "Would you rather have intimacy recorded OR take sexy photos?",
    "Would you rather have candlelit OR spontaneous intimacy?",
    "Would you rather have intimacy in a hotel OR at home?",
    "Would you rather receive a massage OR a striptease?",
    "Would you rather hook up drunk OR sober?",
    "Would you rather have phone sex OR video sex?",
    "Would you rather role-play as strangers OR boss/employee?",
    "Would you rather have intimacy in the morning OR late at night?",
    "Would you rather try edible underwear OR body paint?",
    "Would you rather have intimacy on the beach OR in a pool?",
    "Would you rather be spanked OR spank someone?",
    "Would you rather have intimacy with music OR in silence?",
    "Would you rather experiment with temperature OR texture?",
    "Would you rather have a one-time amazing experience OR consistent good experiences?",
    "Would you rather have intimacy facing each other OR from behind?",
    "Would you rather use flavored OR regular protection?",
    "Would you rather have intimacy in a tent OR under the stars?",
    "Would you rather try tantric OR quickie?",
    "Would you rather have scheduled intimacy OR completely spontaneous?",
    "Would you rather have intimacy after a romantic date OR after a party?",
    "Would you rather talk dirty OR listen to dirty talk?",
    "Would you rather have intimacy with someone experienced OR inexperienced?",
    "Would you rather try 69 OR missionary with a twist?",
    "Would you rather have intimacy in the kitchen OR the living room?"
  ]
};

// Are You Smarter Questions
const areYouSmarter = {
  math: [
    { question: "What is 15 x 12?", options: ["150", "180", "200", "165"], correctIndex: 1 },
    { question: "What is 25% of 80?", options: ["15", "20", "25", "30"], correctIndex: 1 },
    { question: "What is the square root of 144?", options: ["10", "11", "12", "13"], correctIndex: 2 },
    { question: "What is 7 x 8?", options: ["54", "56", "58", "60"], correctIndex: 1 },
    { question: "What is 100 divided by 4?", options: ["20", "25", "30", "35"], correctIndex: 1 },
    { question: "What is 9 + 6 x 2?", options: ["21", "30", "18", "24"], correctIndex: 0 },
    { question: "What is 50% of 200?", options: ["50", "75", "100", "125"], correctIndex: 2 },
    { question: "How many sides does a hexagon have?", options: ["5", "6", "7", "8"], correctIndex: 1 },
    { question: "What is 12 squared?", options: ["124", "144", "164", "184"], correctIndex: 1 },
    { question: "What is 3/4 as a decimal?", options: ["0.25", "0.5", "0.75", "1.0"], correctIndex: 2 }
  ],
  science: [
    { question: "What planet is closest to the sun?", options: ["Venus", "Mercury", "Mars", "Earth"], correctIndex: 1 },
    { question: "What is H2O?", options: ["Hydrogen", "Oxygen", "Water", "Carbon"], correctIndex: 2 },
    { question: "How many bones are in the human body?", options: ["186", "206", "226", "246"], correctIndex: 1 },
    { question: "What gas do plants absorb?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correctIndex: 2 },
    { question: "What is the largest organ in the human body?", options: ["Heart", "Brain", "Liver", "Skin"], correctIndex: 3 },
    { question: "What is the speed of light?", options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "600,000 km/s"], correctIndex: 0 },
    { question: "How many planets are in our solar system?", options: ["7", "8", "9", "10"], correctIndex: 1 },
    { question: "What is the chemical symbol for gold?", options: ["Go", "Gd", "Au", "Ag"], correctIndex: 2 },
    { question: "What force keeps us on the ground?", options: ["Magnetism", "Gravity", "Friction", "Inertia"], correctIndex: 1 },
    { question: "What is the boiling point of water?", options: ["90°C", "100°C", "110°C", "120°C"], correctIndex: 1 }
  ],
  history: [
    { question: "Who was the first President of the United States?", options: ["Thomas Jefferson", "George Washington", "John Adams", "Benjamin Franklin"], correctIndex: 1 },
    { question: "In what year did World War II end?", options: ["1943", "1944", "1945", "1946"], correctIndex: 2 },
    { question: "Who discovered America?", options: ["Christopher Columbus", "Amerigo Vespucci", "Leif Erikson", "Marco Polo"], correctIndex: 0 },
    { question: "What year did the Titanic sink?", options: ["1910", "1911", "1912", "1913"], correctIndex: 2 },
    { question: "Who was the first man on the moon?", options: ["Buzz Aldrin", "Neil Armstrong", "Michael Collins", "John Glenn"], correctIndex: 1 },
    { question: "What ancient wonder is still standing?", options: ["Colossus of Rhodes", "Hanging Gardens", "Great Pyramid", "Lighthouse of Alexandria"], correctIndex: 2 },
    { question: "Who painted the Mona Lisa?", options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"], correctIndex: 1 },
    { question: "What year did the Berlin Wall fall?", options: ["1987", "1988", "1989", "1990"], correctIndex: 2 },
    { question: "Who was the first female Prime Minister of the UK?", options: ["Margaret Thatcher", "Theresa May", "Queen Elizabeth", "Angela Merkel"], correctIndex: 0 },
    { question: "In what year did Columbus discover America?", options: ["1490", "1491", "1492", "1493"], correctIndex: 2 }
  ],
  geography: [
    { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Rome"], correctIndex: 2 },
    { question: "What is the capital of Japan?", options: ["Beijing", "Tokyo", "Seoul", "Bangkok"], correctIndex: 1 },
    { question: "What is the largest continent?", options: ["Africa", "Asia", "North America", "Europe"], correctIndex: 1 },
    { question: "What is the longest river in the world?", options: ["Amazon", "Nile", "Mississippi", "Yangtze"], correctIndex: 1 },
    { question: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Perth"], correctIndex: 2 },
    { question: "What is the capital of Canada?", options: ["Toronto", "Vancouver", "Ottawa", "Montreal"], correctIndex: 2 },
    { question: "What is the capital of Brazil?", options: ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], correctIndex: 2 },
    { question: "What is the capital of Russia?", options: ["St. Petersburg", "Moscow", "Novosibirsk", "Yekaterinburg"], correctIndex: 1 },
    { question: "What is the capital of China?", options: ["Shanghai", "Beijing", "Guangzhou", "Shenzhen"], correctIndex: 1 },
    { question: "What is the capital of India?", options: ["Mumbai", "Kolkata", "New Delhi", "Chennai"], correctIndex: 2 }
  ]
};
// [GAME DATA WILL BE INSERTED HERE]

// ==================== ROUTES ====================

// Redirect root to games hub (BEFORE static middleware)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'games.html'));
});

// ==================== GAME API ENDPOINTS ====================

// Get random question for Truth or Dare
app.get('/api/question/:category/:type', (req, res) => {
    const { category, type } = req.params;

    if (!questions[category] || !questions[category][type]) {
        return res.status(404).json({ error: 'Category or type not found' });
    }

    const availableQuestions = questions[category][type];
    const recentKey = `${category}_${type}`;

    // Get a question that's not been recently shown
    let selectedQuestion;
    let attempts = 0;

    do {
        const randomIndex = Math.floor(Math.random() * availableQuestions.length);
        selectedQuestion = {
            id: `${category}_${type}_${Date.now()}_${randomIndex}`,
            text: availableQuestions[randomIndex],
            type: type,
            category: category
        };
        attempts++;
    } while (recentQuestions.get(recentKey)?.includes(selectedQuestion.text) && attempts < 10);

    // Update recent questions tracking
    if (!recentQuestions.has(recentKey)) {
        recentQuestions.set(recentKey, []);
    }

    const recent = recentQuestions.get(recentKey);
    recent.push(selectedQuestion.text);

    // Keep only last 10 questions per category/type
    if (recent.length > 10) {
        recent.shift();
    }

    res.json(selectedQuestion);
});

// Get random NHIE statement
app.get('/api/nhie/:category', (req, res) => {
    const { category } = req.params;

    if (!nhieStatements[category]) {
        return res.status(404).json({ error: 'Category not found' });
    }

    const statements = nhieStatements[category];
    const randomIndex = Math.floor(Math.random() * statements.length);

    const statement = {
        id: `nhie_${category}_${Date.now()}_${randomIndex}`,
        text: statements[randomIndex],
        category: category
    };

    res.json(statement);
});

// Get random Most Likely To question
app.get('/api/mlt/:category', (req, res) => {
    const { category } = req.params;

    if (!mltQuestions[category]) {
        return res.status(404).json({ error: 'Category not found' });
    }

    const questions = mltQuestions[category];
    const randomIndex = Math.floor(Math.random() * questions.length);

    const question = {
        id: `mlt_${category}_${Date.now()}_${randomIndex}`,
        text: questions[randomIndex],
        category: category
    };

    res.json(question);
});

// Get random Finish the Sentence prompt
app.get('/api/finish-sentence/:category', (req, res) => {
    const { category } = req.params;

    if (!finishSentence[category]) {
        return res.status(404).json({ error: 'Category not found' });
    }

    const prompts = finishSentence[category];
    const randomIndex = Math.floor(Math.random() * prompts.length);

    const prompt = {
        id: `finish_${category}_${Date.now()}_${randomIndex}`,
        text: prompts[randomIndex],
        category: category
    };

    res.json(prompt);
});

// Get random Would You Rather question
app.get('/api/would-you-rather/:category', (req, res) => {
    const { category } = req.params;

    if (!wouldYouRather[category]) {
        return res.status(404).json({ error: 'Category not found' });
    }

    const questions = wouldYouRather[category];
    const randomIndex = Math.floor(Math.random() * questions.length);

    const question = {
        id: `wyr_${category}_${Date.now()}_${randomIndex}`,
        text: questions[randomIndex],
        category: category
    };

    res.json(question);
});

// Get random Are You Smarter question
app.get('/api/are-you-smarter/:category', (req, res) => {
    const { category } = req.params;

    if (!areYouSmarter[category]) {
        return res.status(404).json({ error: 'Category not found' });
    }

    const questions = areYouSmarter[category];
    const randomIndex = Math.floor(Math.random() * questions.length);

    const question = questions[randomIndex];

    res.json(question);
});

// Question voting endpoint
app.post('/api/questions/vote', (req, res) => {
    const { questionId, vote, category } = req.body;

    if (!questionVotes[questionId]) {
        questionVotes[questionId] = { upvotes: 0, downvotes: 0 };
    }

    if (vote === 'up') {
        questionVotes[questionId].upvotes++;
    } else if (vote === 'down') {
        questionVotes[questionId].downvotes++;
    }

    res.json({ success: true, votes: questionVotes[questionId] });
});

// NHIE voting endpoint
app.post('/api/nhie/vote', (req, res) => {
    const { statementId, vote, category } = req.body;

    if (!questionVotes[statementId]) {
        questionVotes[statementId] = { upvotes: 0, downvotes: 0 };
    }

    if (vote === 'up') {
        questionVotes[statementId].upvotes++;
    } else if (vote === 'down') {
        questionVotes[statementId].downvotes++;
    }

    res.json({ success: true, votes: questionVotes[statementId] });
});

// Custom question submission
app.post('/api/custom-question', (req, res) => {
    const { category, type, question } = req.body;
    
    if (!category || !type || !question) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (!customQuestions[category] || !customQuestions[category][type]) {
        return res.status(400).json({ error: 'Invalid category or type' });
    }
    
    customQuestions[category][type].push(question);
    
    res.json({ success: true, message: 'Question added successfully' });
});

// Admin: Get all questions for a category/type
app.get('/api/admin/questions/:category/:type', (req, res) => {
    const { category, type } = req.params;
    
    if (!questions[category] || !questions[category][type]) {
        return res.status(404).json({ error: 'Category or type not found' });
    }
    
    // Combine default and custom questions
    const defaultQuestions = questions[category][type].map((text, index) => ({
        id: `default_${category}_${type}_${index}`,
        text,
        source: 'default',
        category,
        type
    }));
    
    const custom = customQuestions[category]?.[type]?.map((text, index) => ({
        id: `custom_${category}_${type}_${index}`,
        text,
        source: 'custom',
        category,
        type
    })) || [];
    
    const allQuestions = [...defaultQuestions, ...custom];
    
    res.json({ questions: allQuestions });
});

// Admin: Add new question
app.post('/api/admin/question', (req, res) => {
    const { category, type, text } = req.body;
    
    if (!category || !type || !text) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (!questions[category] || !questions[category][type]) {
        return res.status(400).json({ error: 'Invalid category or type' });
    }
    
    // Add to custom questions
    if (!customQuestions[category]) {
        customQuestions[category] = { truths: [], dares: [] };
    }
    if (!customQuestions[category][type]) {
        customQuestions[category][type] = [];
    }
    
    customQuestions[category][type].push(text);
    
    res.json({ success: true, message: 'Question added successfully' });
});

// Admin: Edit question
app.put('/api/admin/question', (req, res) => {
    const { id, text, category, type } = req.body;
    
    if (!id || !text || !category || !type) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Parse ID to determine source
    const [source, ...idParts] = id.split('_');
    
    if (source === 'default') {
        // Edit default question (modify the array)
        const index = parseInt(idParts[idParts.length - 1]);
        if (questions[category] && questions[category][type] && questions[category][type][index] !== undefined) {
            questions[category][type][index] = text;
            res.json({ success: true, message: 'Question updated successfully' });
        } else {
            res.status(404).json({ error: 'Question not found' });
        }
    } else if (source === 'custom') {
        // Edit custom question
        const index = parseInt(idParts[idParts.length - 1]);
        if (customQuestions[category] && customQuestions[category][type] && customQuestions[category][type][index] !== undefined) {
            customQuestions[category][type][index] = text;
            res.json({ success: true, message: 'Question updated successfully' });
        } else {
            res.status(404).json({ error: 'Question not found' });
        }
    } else {
        res.status(400).json({ error: 'Invalid question ID format' });
    }
});

// Admin: Delete question
app.delete('/api/admin/question/:id/:category/:type', (req, res) => {
    const { id, category, type } = req.params;
    
    // Parse ID to determine source
    const [source, ...idParts] = id.split('_');
    
    if (source === 'default') {
        // Cannot delete default questions
        return res.status(400).json({ error: 'Cannot delete default questions' });
    } else if (source === 'custom') {
        // Delete custom question
        const index = parseInt(idParts[idParts.length - 1]);
        if (customQuestions[category] && customQuestions[category][type] && customQuestions[category][type][index] !== undefined) {
            customQuestions[category][type].splice(index, 1);
            res.json({ success: true, message: 'Question deleted successfully' });
        } else {
            res.status(404).json({ error: 'Question not found' });
        }
    } else {
        res.status(400).json({ error: 'Invalid question ID format' });
    }
});

// Admin: Get statistics
app.get('/api/admin/stats', (req, res) => {
    const stats = {};
    
    Object.keys(questions).forEach(category => {
        stats[category] = {
            truths: {
                total: (questions[category].truths?.length || 0) + (customQuestions[category]?.truths?.length || 0),
                default: questions[category].truths?.length || 0,
                custom: customQuestions[category]?.truths?.length || 0
            },
            dares: {
                total: (questions[category].dares?.length || 0) + (customQuestions[category]?.dares?.length || 0),
                default: questions[category].dares?.length || 0,
                custom: customQuestions[category]?.dares?.length || 0
            }
        };
    });
    
    res.json({ stats });
});

// ==================== STATIC FILES & ROUTES ====================

// Root route - Serve landing page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'landing.html'));
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));


// Socket.io handlers
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user-connected', (user) => {
    socket.user = user;
  });

  socket.on('join-room', (roomCode) => {
    socket.join(roomCode);
    console.log(`User ${socket.user?.username} joined room ${roomCode}`);
  });

  socket.on('leave-room', (roomCode) => {
    socket.leave(roomCode);
  });

  socket.on('player-ready', ({ roomCode, userId, isReady }) => {
    const room = rooms.find(r => r.code === roomCode);
    if (room) {
      const player = room.players.find(p => p.id === userId);
      if (player) {
        player.isReady = isReady;
        io.to(roomCode).emit('room-updated', room);
      }
    }
  });

  socket.on('start-game', ({ roomCode, category }) => {
    const room = rooms.find(r => r.code === roomCode);
    if (room) {
      room.status = 'playing';
      room.category = category;
      room.currentTurnIndex = 0;
      io.to(roomCode).emit('game-started', {
        category,
        currentPlayer: room.players[0]
      });
    }
  });

  socket.on('card-drawn', ({ roomCode, type, question, player }) => {
    socket.to(roomCode).emit('card-drawn', { type, question, player });
  });

  socket.on('next-turn', ({ roomCode, turnIndex }) => {
    const room = rooms.find(r => r.code === roomCode);
    if (room) {
      room.currentTurnIndex = turnIndex;
      const currentPlayer = room.players[turnIndex % room.players.length];
      io.to(roomCode).emit('next-turn', {
        currentPlayer,
        turnIndex
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// ==================== ROOM MANAGEMENT ====================

// Create room
app.post('/api/rooms/create', (req, res) => {
  const { username, maxPlayers } = req.body;

  const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const room = {
    code: roomCode,
    hostId: Date.now().toString(),
    players: [{
      id: Date.now().toString(),
      username,
      isHost: true,
      isReady: false
    }],
    maxPlayers: maxPlayers || 8,
    status: 'waiting',
    createdAt: new Date()
  };

  rooms.push(room);
  res.json({ room });
});

// Join room
app.post('/api/rooms/join', (req, res) => {
  const { code, username } = req.body;

  const room = rooms.find(r => r.code === code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  if (room.players.length >= room.maxPlayers) {
    return res.status(400).json({ error: 'Room is full' });
  }

  if (room.status === 'playing') {
    return res.status(400).json({ error: 'Game already in progress' });
  }

  const player = {
    id: Date.now().toString(),
    username,
    isHost: false,
    isReady: false
  };

  room.players.push(player);
  io.emit('rooms-updated', rooms);

  res.json({ room, player });
});

// Get room
app.get('/api/rooms/:code', (req, res) => {
  const room = rooms.find(r => r.code === req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  res.json({ room });
});

// Get active rooms
app.get('/api/rooms/active', (req, res) => {
  const activeRooms = rooms.filter(r => r.status === 'waiting');
  res.json({ rooms: activeRooms });
});

// Leave room
app.post('/api/rooms/leave', (req, res) => {
  const { code, userId } = req.body;

  const room = rooms.find(r => r.code === code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  room.players = room.players.filter(p => p.id !== userId);

  // If host left, assign new host or delete room
  if (room.players.length === 0) {
    rooms = rooms.filter(r => r.code !== code);
  } else if (room.hostId === userId) {
    room.hostId = room.players[0].id;
    room.players[0].isHost = true;
  }

  io.emit('rooms-updated', rooms);
  io.to(room.code).emit('player-left', { userId });

  res.json({ success: true });
});

// ==================== USER SUBMISSIONS ====================

// Rate limiting storage
const submissionRateLimit = new Map();

// Clean old rate limit entries every hour
setInterval(() => {
    const oneHourAgo = Date.now() - 3600000;
    for (const [ip, data] of submissionRateLimit.entries()) {
        if (data.resetTime < oneHourAgo) {
            submissionRateLimit.delete(ip);
        }
    }
}, 3600000);

// Submit question endpoint
app.post('/api/submit-question', async (req, res) => {
    const ip = req.ip || req.connection.remoteAddress;
    const { game, category, type, text, email } = req.body;

    // Rate limiting
    const rateLimitKey = ip.replace(/:/g, '-');
    const rateLimit = submissionRateLimit.get(rateLimitKey) || {
        count: 0,
        resetTime: Date.now() + 3600000
    };

    const maxSubmissions = parseInt(process.env.RATE_LIMIT_SUBMISSIONS) || 5;
    if (rateLimit.count >= maxSubmissions) {
        return res.status(429).json({
            error: `Rate limit exceeded. Maximum ${maxSubmissions} submissions per hour.`
        });
    }

    // Validation
    if (!game || !category || !text) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (text.length < 10) {
        return res.status(400).json({ error: 'Question must be at least 10 characters' });
    }

    if (text.length > 500) {
        return res.status(400).json({ error: 'Question must be less than 500 characters' });
    }

    // Create submission object
    const submission = {
        game,
        category,
        type: type || null,
        text: text.trim(),
        email: email || 'anonymous',
        submittedAt: new Date(),
        submittedBy: {
            ip: rateLimitKey,
            userAgent: req.headers['user-agent']
        },
        status: 'pending'
    };

    // AI Moderation (if enabled)
    if (process.env.AI_MODERATION_ENABLED === 'true' && process.env.OPENAI_API_KEY) {
        try {
            console.log('🤖 Running AI moderation...');
            const moderation = await moderateWithAI(text, category, game);
            submission.aiModeration = moderation;

            // Auto-reject if AI flags as inappropriate
            if (!moderation.appropriate || moderation.recommendation === 'reject') {
                submission.status = 'rejected';
                submission.adminReview = {
                    reviewedBy: 'ai-auto',
                    reviewedAt: new Date(),
                    notes: `Auto-rejected: ${moderation.reasoning}`
                };
            }
        } catch (error) {
            console.error('AI moderation error:', error);
            // Continue without AI moderation
        }
    }

    // Save submission
    try {
        if (isConnected()) {
            // Save to MongoDB
            const result = await submissionOperations.create(submission);
            if (!result.success) {
                throw new Error(result.error);
            }
            console.log('✅ Submission saved to MongoDB');
        } else {
            // Fallback: Save to JSON file
            const submissionsFile = path.join(__dirname, 'submissions.json');
            let submissions = [];
            try {
                const data = await fs.readFile(submissionsFile, 'utf8');
                submissions = JSON.parse(data);
            } catch (err) {
                // File doesn't exist yet
            }
            submission.id = Date.now() + Math.random().toString(36);
            submissions.push(submission);
            await fs.writeFile(submissionsFile, JSON.stringify(submissions, null, 2));
            console.log('✅ Submission saved to file');
        }
    } catch (error) {
        console.error('Error saving submission:', error);
        return res.status(500).json({ error: 'Failed to save submission' });
    }

    // Update rate limit
    rateLimit.count++;
    submissionRateLimit.set(rateLimitKey, rateLimit);

    // Response message based on status
    let message = 'Question submitted successfully!';
    if (submission.status === 'rejected') {
        message = 'Question was automatically rejected. Please review our guidelines and try again.';
    } else if (submission.aiModeration && submission.aiModeration.recommendation === 'review') {
        message = 'Question submitted! It will be reviewed by our team before going live.';
    } else {
        message = 'Question submitted! Thank you for contributing!';
    }

    res.json({
        success: true,
        message,
        status: submission.status,
        remainingSubmissions: maxSubmissions - rateLimit.count
    });
});

// Get pending submissions (admin only)
app.get('/api/admin/submissions', async (req, res) => {
    // Simple admin check (you can enhance this)
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        if (isConnected()) {
            const result = await submissionOperations.getPending(100);
            res.json(result.submissions || []);
        } else {
            // Read from file
            const submissionsFile = path.join(__dirname, 'submissions.json');
            try {
                const data = await fs.readFile(submissionsFile, 'utf8');
                const submissions = JSON.parse(data);
                const pending = submissions.filter(s => s.status === 'pending');
                res.json(pending);
            } catch (err) {
                res.json([]);
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Approve submission (admin only)
app.post('/api/admin/submissions/:id/approve', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        if (isConnected()) {
            const result = await submissionOperations.approve(req.params.id, 'admin');
            res.json(result);
        } else {
            // Update file
            const submissionsFile = path.join(__dirname, 'submissions.json');
            const data = await fs.readFile(submissionsFile, 'utf8');
            const submissions = JSON.parse(data);
            const submission = submissions.find(s => s.id === req.params.id);
            if (submission) {
                submission.status = 'approved';
                submission.adminReview = {
                    reviewedBy: 'admin',
                    reviewedAt: new Date()
                };
                await fs.writeFile(submissionsFile, JSON.stringify(submissions, null, 2));
                res.json({ success: true, submission });
            } else {
                res.status(404).json({ error: 'Submission not found' });
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Reject submission (admin only)
app.post('/api/admin/submissions/:id/reject', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        if (isConnected()) {
            const result = await submissionOperations.reject(req.params.id, 'admin');
            res.json(result);
        } else {
            // Update file
            const submissionsFile = path.join(__dirname, 'submissions.json');
            const data = await fs.readFile(submissionsFile, 'utf8');
            const submissions = JSON.parse(data);
            const submission = submissions.find(s => s.id === req.params.id);
            if (submission) {
                submission.status = 'rejected';
                submission.adminReview = {
                    reviewedBy: 'admin',
                    reviewedAt: new Date()
                };
                await fs.writeFile(submissionsFile, JSON.stringify(submissions, null, 2));
                res.json({ success: true, submission });
            } else {
                res.status(404).json({ error: 'Submission not found' });
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get submission statistics (admin only)
app.get('/api/admin/submission-stats', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        if (isConnected()) {
            const result = await submissionOperations.getStats();
            res.json(result.stats);
        } else {
            // Calculate from file
            const submissionsFile = path.join(__dirname, 'submissions.json');
            try {
                const data = await fs.readFile(submissionsFile, 'utf8');
                const submissions = JSON.parse(data);
                const stats = {
                    total: submissions.length,
                    pending: submissions.filter(s => s.status === 'pending').length,
                    approved: submissions.filter(s => s.status === 'approved').length,
                    rejected: submissions.filter(s => s.status === 'rejected').length
                };
                res.json(stats);
            } catch (err) {
                res.json({ total: 0, pending: 0, approved: 0, rejected: 0 });
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== ERROR HANDLING ====================

// 404 Handler - Must be after all routes
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Not Found',
        message: `Cannot ${req.method} ${req.path}`,
        availableEndpoints: [
            '/api/question/:category/:type',
            '/api/nhie/:category',
            '/api/mlt/:category',
            '/api/finish-sentence/:category',
            '/api/would-you-rather/:category'
        ]
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('❌ Error:', err);
    
    // Log to error tracking service if available
    if (process.env.SENTRY_DSN) {
        // Sentry.captureException(err);
    }
    
    // Don't leak error details in production
    const message = NODE_ENV === 'production' 
        ? 'An error occurred. Please try again later.'
        : err.message;
    
    res.status(err.status || 500).json({
        error: 'Internal Server Error',
        message: message,
        ...(NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n⚠️  SIGTERM received. Shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n⚠️  SIGINT received. Shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

// Unhandled Promise Rejection
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    // In production, you might want to exit and let PM2 restart
    if (NODE_ENV === 'production') {
        process.exit(1);
    }
});

// Uncaught Exception
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    // In production, exit immediately
    if (NODE_ENV === 'production') {
        process.exit(1);
    }
});

// ==================== START SERVER ====================

server.listen(PORT, () => {
  console.log(`\n🚀 Wild Nights Server Started!`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`🌍 Environment:  ${NODE_ENV}`);
  console.log(`🎮 Game Hub:     http://localhost:${PORT}`);
  console.log(`🔐 Login:        http://localhost:${PORT}/auth.html`);
  console.log(`🎛️  Admin:        http://localhost:${PORT}/admin.html`);
  console.log(`✏️  Submit:       http://localhost:${PORT}/submit-question.html`);
  console.log(`🔞 Age Gate:     http://localhost:${PORT}/age-gate.html`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📊 Status:`);
  console.log(`   MongoDB:      ${isConnected() ? '✅ Connected' : '⚠️  Not connected (using file storage)'}`);
  console.log(`   AI Mod:       ${process.env.AI_MODERATION_ENABLED === 'true' ? '✅ Enabled' : '⚠️  Disabled'}`);
  console.log(`   Rate Limit:   ${MAX_REQUESTS} requests/${RATE_LIMIT_WINDOW/1000}s`);
  console.log(`   CORS:         ${NODE_ENV === 'production' ? '🔒 Restricted' : '🔓 Open (dev)'}`);
  console.log(`   Security:     ${NODE_ENV === 'production' ? '✅ Enhanced' : '⚠️  Dev mode'}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});
