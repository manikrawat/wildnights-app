// ========================================
// ADDITIONAL QUESTION PACKS
// ========================================

console.log('📚 question-packs.js loaded!');

const QUESTION_PACKS = {
    // 🎓 COLLEGE EDITION
    college: {
        name: 'College Edition',
        icon: '🎓',
        questions: [
            "Never have I ever pulled an all-nighter before an exam",
            "Never have I ever skipped class to sleep in",
            "Never have I ever had a crush on a professor",
            "Never have I ever cheated on a test",
            "Never have I ever joined a fraternity or sorority",
            "Never have I ever hooked up at a dorm party",
            "Never have I ever fallen asleep in a lecture",
            "Never have I ever lied to my parents about my grades",
            "Never have I ever drunk-texted an ex at 3 AM",
            "Never have I ever gone to class still drunk from the night before",
            "Never have I ever made out in the library",
            "Never have I ever been to a foam party",
            "Never have I ever streaked across campus",
            "Never have I ever dated two people from the same friend group",
            "Never have I ever faked being sick to skip an exam",
            "Never have I ever had a one night stand with someone from class",
            "Never have I ever been kicked out of a bar",
            "Never have I ever gone commando to class",
            "Never have I ever hooked up with a roommate's ex",
            "Never have I ever thrown up at a frat party"
        ],
        truths: [
            "What's the most embarrassing thing you've done drunk at college?",
            "Who's the hottest professor you've ever had?",
            "What's your most regrettable hookup story?",
            "Have you ever hooked up with someone just for a better grade?",
            "What's the wildest party you've been to?",
            "Have you ever had feelings for a roommate?",
            "What's the longest you've gone without showering during finals?",
            "Who on campus would you most want to sleep with?",
            "What's your most embarrassing drunk text?",
            "Have you ever stolen food from the dining hall?"
        ],
        dares: [
            "Call your ex and tell them you miss them",
            "Text your crush right now",
            "Show your most embarrassing photo from freshman year",
            "Do your best twerking impression",
            "Let someone post anything on your Instagram story",
            "Sing the fight song at the top of your lungs",
            "Do a keg stand (or pretend to)",
            "Let everyone read your last 5 text messages",
            "Dance like nobody's watching for 30 seconds",
            "Eat a spoonful of hot sauce"
        ]
    },
    
    // 💼 WORK EDITION
    work: {
        name: 'Work Edition',
        icon: '💼',
        questions: [
            "Never have I ever had a crush on a coworker",
            "Never have I ever called in sick when I was perfectly fine",
            "Never have I ever sent a risky message on Slack",
            "Never have I ever gossiped about my boss",
            "Never have I ever hooked up with someone from work",
            "Never have I ever been drunk at a work event",
            "Never have I ever stolen office supplies",
            "Never have I ever lied on my resume",
            "Never have I ever cried at work",
            "Never have I ever fantasized about quitting dramatically",
            "Never have I ever bad-mouthed the company on social media",
            "Never have I ever pretended to work while doing nothing",
            "Never have I ever snooped through a coworker's desk",
            "Never have I ever dated my boss",
            "Never have I ever been to an office party I regret",
            "Never have I ever faked enthusiasm in a meeting",
            "Never have I ever sent an email to the wrong person",
            "Never have I ever taken credit for someone else's work",
            "Never have I ever napped in the bathroom",
            "Never have I ever hooked up in the office"
        ],
        truths: [
            "Who at work would you most like to date?",
            "What's the worst mistake you've made at work?",
            "Have you ever stolen anything from the office?",
            "What do you really think about your boss?",
            "Have you ever lied to get out of a work obligation?",
            "What's your biggest work secret?",
            "Have you ever had inappropriate thoughts about a colleague?",
            "What's the most unprofessional thing you've done?",
            "Have you ever trash-talked a coworker?",
            "Would you date someone from work?"
        ]
    },
    
    // 🏖️ VACATION EDITION
    vacation: {
        name: 'Vacation Edition',
        icon: '🏖️',
        questions: [
            "Never have I ever had a vacation romance",
            "Never have I ever gone skinny dipping on vacation",
            "Never have I ever missed my flight due to a hangover",
            "Never have I ever hooked up with someone I met while traveling",
            "Never have I ever gotten lost in a foreign country",
            "Never have I ever been kicked out of a hotel",
            "Never have I ever gotten a tattoo while drunk on vacation",
            "Never have I ever lied about where I was on vacation",
            "Never have I ever joined the mile high club",
            "Never have I ever had a threesome on vacation",
            "Never have I ever gone to a nude beach",
            "Never have I ever eaten something weird while traveling",
            "Never have I ever been scammed by a local",
            "Never have I ever gotten into trouble with the law abroad",
            "Never have I ever had a vacation fling with someone famous",
            "Never have I ever been too drunk to remember a vacation night",
            "Never have I ever hooked up on a plane",
            "Never have I ever gotten matching tattoos with vacation friends",
            "Never have I ever extended a vacation without telling anyone",
            "Never have I ever snuck someone into my hotel room"
        ]
    },
    
    // 🎄 HOLIDAY EDITION
    holiday: {
        name: 'Holiday Edition',
        icon: '🎄',
        christmas: [
            "Never have I ever kissed someone under the mistletoe",
            "Never have I ever regifted a Christmas present",
            "Never have I ever gotten drunk at a family holiday dinner",
            "Never have I ever hooked up at a holiday party",
            "Never have I ever faked being sick to skip a family gathering",
            "Never have I ever snooped for Christmas presents",
            "Never have I ever made out with someone on New Year's Eve",
            "Never have I ever been too drunk to remember New Year's",
            "Never have I ever broken a New Year's resolution immediately",
            "Never have I ever had a holiday romance"
        ],
        halloween: [
            "Never have I ever hooked up with someone in costume",
            "Never have I ever stolen someone's Halloween candy",
            "Never have I ever worn a sexy costume",
            "Never have I ever been to a haunted house and cried",
            "Never have I ever made out at a Halloween party",
            "Never have I ever done something illegal on Halloween",
            "Never have I ever had a threesome on Halloween",
            "Never have I ever gotten blackout drunk on Halloween",
            "Never have I ever crashed a Halloween party",
            "Never have I ever hooked up with someone whose face I never saw"
        ]
    },
    
    // 🎬 POP CULTURE EDITION
    popculture: {
        name: 'Pop Culture',
        icon: '🎬',
        questions: [
            "Never have I ever binged an entire TV series in one day",
            "Never have I ever cried over a fictional character's death",
            "Never have I ever had a celebrity crush",
            "Never have I ever spent money on a celebrity's merchandise",
            "Never have I ever fantasized about a TV or movie character",
            "Never have I ever dressed up as a character for a premiere",
            "Never have I ever argued about a movie/show ending",
            "Never have I ever watched a show just because everyone else was",
            "Never have I ever shipped two characters romantically",
            "Never have I ever written fan fiction",
            "Never have I ever met a celebrity and embarrassed myself",
            "Never have I ever named a pet after a fictional character",
            "Never have I ever gotten emotional over a TV show finale",
            "Never have I ever stalked a celebrity's social media",
            "Never have I ever waited in line for hours for a movie",
            "Never have I ever cosplayed as a character",
            "Never have I ever had a dream about a celebrity",
            "Never have I ever defended a show nobody else likes",
            "Never have I ever spoiled a movie or show for someone",
            "Never have I ever fallen asleep during a movie at the theater"
        ]
    },
    
    // 🎮 GAMER EDITION
    gamer: {
        name: 'Gamer Edition',
        icon: '🎮',
        questions: [
            "Never have I ever rage quit a game",
            "Never have I ever thrown a controller",
            "Never have I ever stayed up all night gaming",
            "Never have I ever lied about being sick to stay home and game",
            "Never have I ever spent money on in-game purchases",
            "Never have I ever had an online gaming romance",
            "Never have I ever gotten into a real fight over a game",
            "Never have I ever been banned from a game",
            "Never have I ever trash-talked someone online",
            "Never have I ever cried over losing a game",
            "Never have I ever broken something while gaming",
            "Never have I ever catfished someone in a game",
            "Never have I ever skipped important plans to game",
            "Never have I ever fallen asleep with a controller in my hand",
            "Never have I ever yelled at teammates through the mic",
            "Never have I ever pretended to be the opposite gender in a game",
            "Never have I ever had a crush on a gaming streamer",
            "Never have I ever spent 100+ hours on a single game",
            "Never have I ever gotten carpal tunnel from gaming",
            "Never have I ever lied about my rank in a game"
        ]
    }
};

// Function to get questions from a pack
function getPackQuestions(packName, category = 'questions') {
    const pack = QUESTION_PACKS[packName];
    if (!pack) {
        console.warn('Pack not found:', packName);
        return [];
    }
    
    return pack[category] || pack.questions || [];
}

// Function to get random question from pack
function getRandomFromPack(packName, category = 'questions') {
    const questions = getPackQuestions(packName, category);
    if (questions.length === 0) return null;
    
    return questions[Math.floor(Math.random() * questions.length)];
}

// Function to get all available packs
function getAllPacks() {
    return Object.keys(QUESTION_PACKS).map(key => ({
        id: key,
        ...QUESTION_PACKS[key]
    }));
}

// Export for use in other files
window.QUESTION_PACKS = QUESTION_PACKS;
window.getPackQuestions = getPackQuestions;
window.getRandomFromPack = getRandomFromPack;
window.getAllPacks = getAllPacks;

console.log('✅ Question packs ready!', Object.keys(QUESTION_PACKS).length, 'packs loaded');
