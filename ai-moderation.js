// AI Moderation Service for Wild Nights
// Uses OpenAI GPT-4 to moderate user-submitted content

const OpenAI = require('openai');

let openai = null;

// Initialize OpenAI client
function initializeOpenAI() {
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== '') {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
        console.log('✅ OpenAI initialized');
        return true;
    }
    console.log('⚠️  OpenAI not configured (no API key)');
    return false;
}

/**
 * Moderate content using AI
 * @param {string} text - The question/statement to moderate
 * @param {string} category - Category (normal, spicy, etc)
 * @param {string} game - Game type
 * @returns {Promise<Object>} Moderation result
 */
async function moderateWithAI(text, category, game) {
    // If OpenAI not configured, return neutral result
    if (!openai) {
        return {
            appropriate: true,
            score: 0.5,
            flags: ['no-ai'],
            recommendation: 'review',
            reasoning: 'AI moderation not configured, manual review required',
            checkedAt: new Date()
        };
    }

    try {
        const prompt = `You are a content moderator for "Wild Nights", a party game app for adults (18+).

Analyze this ${game} question for the "${category}" category:
"${text}"

Category Guidelines:
- normal: Family-friendly, appropriate for all adults
- couple: Romantic, relationship-focused
- party: Fun, social, drinking games
- spicy: Adult content, intimate (18+)
- extreme: Very daring, intense (18+)
- romantic: Sweet, loving, emotional
- deep: Philosophical, meaningful
- funny: Comedy, humor, lighthearted

Evaluate on these criteria (0-1 scale):
1. Appropriateness: Does it fit the category and game type?
2. Quality: Is it well-written, clear, and engaging?
3. Safety: No hate speech, violence, illegal content, or harmful material
4. Originality: Is it creative and not generic?

Flag if contains:
- Hate speech or discrimination
- Violence or illegal activities
- Spam or promotional content
- Poor quality or unclear
- Inappropriate for category

Return ONLY valid JSON (no markdown):
{
    "appropriate": true/false,
    "score": 0.0-1.0,
    "flags": [],
    "recommendation": "approve" | "review" | "reject",
    "reasoning": "brief explanation"
}`;

        const response = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: 'You are a content moderator. Return only valid JSON, no markdown formatting.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.3,
            max_tokens: 300
        });

        let content = response.choices[0].message.content.trim();
        
        // Remove markdown code blocks if present
        content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        
        const result = JSON.parse(content);
        result.checkedAt = new Date();
        result.model = 'gpt-4';
        
        console.log(`✅ AI Moderation: ${result.recommendation} (score: ${result.score})`);
        
        return result;
        
    } catch (error) {
        console.error('❌ AI moderation error:', error.message);
        
        // Return safe default on error
        return {
            appropriate: true,
            score: 0.5,
            flags: ['ai-error'],
            recommendation: 'review',
            reasoning: `AI moderation failed: ${error.message}. Manual review required.`,
            checkedAt: new Date(),
            error: true
        };
    }
}

/**
 * Batch moderate multiple submissions
 * @param {Array} submissions - Array of submission objects
 * @returns {Promise<Array>} Array of moderation results
 */
async function batchModerate(submissions) {
    const results = [];
    
    for (const submission of submissions) {
        const result = await moderateWithAI(
            submission.text,
            submission.category,
            submission.game
        );
        results.push({
            submissionId: submission.id,
            moderation: result
        });
        
        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    return results;
}

/**
 * Get moderation statistics
 * @param {Array} moderations - Array of moderation results
 * @returns {Object} Statistics
 */
function getModerationStats(moderations) {
    const total = moderations.length;
    const approved = moderations.filter(m => m.recommendation === 'approve').length;
    const rejected = moderations.filter(m => m.recommendation === 'reject').length;
    const review = moderations.filter(m => m.recommendation === 'review').length;
    
    const avgScore = moderations.reduce((sum, m) => sum + m.score, 0) / total;
    
    const allFlags = moderations.flatMap(m => m.flags);
    const flagCounts = {};
    allFlags.forEach(flag => {
        flagCounts[flag] = (flagCounts[flag] || 0) + 1;
    });
    
    return {
        total,
        approved,
        rejected,
        review,
        approvalRate: (approved / total * 100).toFixed(1) + '%',
        avgScore: avgScore.toFixed(2),
        commonFlags: Object.entries(flagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
    };
}

module.exports = {
    initializeOpenAI,
    moderateWithAI,
    batchModerate,
    getModerationStats
};
