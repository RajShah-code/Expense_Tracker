const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },

    targetAmount: {
        type: Number,
        required: true,
        min: 1,
    },

    currentAmount: {
        type: Number,
        default: 0,
        min: 0,
    },

    targetDate: {
        type: Date,
        required: true,
    },

    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
    },
}, {
    timestamps: true,
});

goalSchema.index({ user: 1 });

module.exports = mongoose.model('Goal', goalSchema);