const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01,
    },

    category: {
        type: String,
        required: true,
        trim: true,
    },

    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
    },

    date: {
        type: Date,
        required: true,
        default: Date.now,
    },

    notes: {
        type: String,
        default: '',
        maxlength: 500,
    },
}, {
    timestamps: true,
});

incomeSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Income', incomeSchema);