// Database Configuration for Wild Nights
// MongoDB integration for user submissions

const mongoose = require('mongoose');

// Submission Schema
const submissionSchema = new mongoose.Schema({
    game: {
        type: String,
        required: true,
        enum: ['truth-or-dare', 'never-have-i-ever', 'most-likely-to', 'finish-sentence', 'would-you-rather', 'are-you-smarter']
    },
    category: {
        type: String,
        required: true,
        enum: ['normal', 'couple', 'party', 'spicy', 'extreme', 'romantic', 'deep', 'funny', 'math', 'science', 'history', 'geography']
    },
    type: {
        type: String,
        enum: ['truth', 'dare', 'statement', 'question', null]
    },
    text: {
        type: String,
        required: true,
        minlength: 10,
        maxlength: 500
    },
    email: {
        type: String,
        default: 'anonymous'
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    submittedBy: {
        ip: String,
        userAgent: String
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    aiModeration: {
        appropriate: Boolean,
        score: Number,
        flags: [String],
        recommendation: String,
        reasoning: String,
        checkedAt: Date,
        model: String,
        error: Boolean
    },
    adminReview: {
        reviewedBy: String,
        reviewedAt: Date,
        notes: String
    },
    votes: {
        up: { type: Number, default: 0 },
        down: { type: Number, default: 0 }
    },
    metadata: {
        views: { type: Number, default: 0 },
        reports: { type: Number, default: 0 },
        featured: { type: Boolean, default: false }
    }
}, {
    timestamps: true
});

// Indexes for performance
submissionSchema.index({ status: 1, submittedAt: -1 });
submissionSchema.index({ game: 1, category: 1 });
submissionSchema.index({ 'aiModeration.recommendation': 1 });

// Virtual for approval rate
submissionSchema.virtual('approvalRate').get(function() {
    const total = this.votes.up + this.votes.down;
    if (total === 0) return 0;
    return (this.votes.up / total * 100).toFixed(1);
});

const Submission = mongoose.model('Submission', submissionSchema);

// Analytics Schema
const analyticsSchema = new mongoose.Schema({
    date: { type: Date, default: Date.now },
    type: String,
    data: mongoose.Schema.Types.Mixed
});

const Analytics = mongoose.model('Analytics', analyticsSchema);

// Connect to MongoDB
async function connectDB() {
    try {
        if (!process.env.MONGODB_URI) {
            console.log('⚠️  MongoDB not configured (no URI in .env)');
            return false;
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ MongoDB connected');
        return true;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        return false;
    }
}

// Disconnect from MongoDB
async function disconnectDB() {
    try {
        await mongoose.disconnect();
        console.log('MongoDB disconnected');
    } catch (error) {
        console.error('MongoDB disconnect error:', error);
    }
}

// Check if MongoDB is connected
function isConnected() {
    return mongoose.connection.readyState === 1;
}

// Submission CRUD operations
const submissionOperations = {
    // Create new submission
    async create(data) {
        try {
            const submission = new Submission(data);
            await submission.save();
            return { success: true, submission };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Get all pending submissions
    async getPending(limit = 50) {
        try {
            const submissions = await Submission
                .find({ status: 'pending' })
                .sort({ submittedAt: -1 })
                .limit(limit);
            return { success: true, submissions };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Get submission by ID
    async getById(id) {
        try {
            const submission = await Submission.findById(id);
            return { success: true, submission };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Approve submission
    async approve(id, reviewedBy = 'admin', notes = '') {
        try {
            const submission = await Submission.findByIdAndUpdate(
                id,
                {
                    status: 'approved',
                    'adminReview.reviewedBy': reviewedBy,
                    'adminReview.reviewedAt': new Date(),
                    'adminReview.notes': notes
                },
                { new: true }
            );
            return { success: true, submission };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Reject submission
    async reject(id, reviewedBy = 'admin', notes = '') {
        try {
            const submission = await Submission.findByIdAndUpdate(
                id,
                {
                    status: 'rejected',
                    'adminReview.reviewedBy': reviewedBy,
                    'adminReview.reviewedAt': new Date(),
                    'adminReview.notes': notes
                },
                { new: true }
            );
            return { success: true, submission };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Get approved submissions for a game/category
    async getApproved(game, category, limit = 100) {
        try {
            const submissions = await Submission
                .find({ 
                    status: 'approved',
                    game,
                    category
                })
                .sort({ 'votes.up': -1 })
                .limit(limit);
            return { success: true, submissions };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Vote on submission
    async vote(id, voteType) {
        try {
            const update = voteType === 'up' 
                ? { $inc: { 'votes.up': 1 } }
                : { $inc: { 'votes.down': 1 } };
            
            const submission = await Submission.findByIdAndUpdate(
                id,
                update,
                { new: true }
            );
            return { success: true, submission };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Get statistics
    async getStats() {
        try {
            const total = await Submission.countDocuments();
            const pending = await Submission.countDocuments({ status: 'pending' });
            const approved = await Submission.countDocuments({ status: 'approved' });
            const rejected = await Submission.countDocuments({ status: 'rejected' });
            
            const byGame = await Submission.aggregate([
                { $group: { _id: '$game', count: { $sum: 1 } } }
            ]);
            
            const byCategory = await Submission.aggregate([
                { $group: { _id: '$category', count: { $sum: 1 } } }
            ]);
            
            const topContributors = await Submission.aggregate([
                { $match: { email: { $ne: 'anonymous' } } },
                { $group: { _id: '$email', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]);
            
            return {
                success: true,
                stats: {
                    total,
                    pending,
                    approved,
                    rejected,
                    approvalRate: total > 0 ? (approved / total * 100).toFixed(1) + '%' : '0%',
                    byGame,
                    byCategory,
                    topContributors
                }
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // Delete submission
    async delete(id) {
        try {
            await Submission.findByIdAndDelete(id);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
};

module.exports = {
    connectDB,
    disconnectDB,
    isConnected,
    Submission,
    Analytics,
    submissionOperations
};
