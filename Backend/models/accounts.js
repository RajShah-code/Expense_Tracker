const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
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
        maxlength: 50,
    },

    type: {
        type: String,
        enum: [
            'Cash',
            'Savings',
            'Current',
            'Wallet',
            'Investment',
            'Emergency Fund',
        ],
        default: 'Cash',
    },

    balance: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
    },

    color: {
        type: String,
        default: 'emerald',
    },

    icon: {
        type: String,
        default: 'FiPocket',
    },

    pinned: {
        type: Boolean,
        default: false,
    },

    hidden: {
        type: Boolean,
        default: false,
    },

    isDeletable: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});

accountSchema.index({ user: 1 });

module.exports = mongoose.model('Account', accountSchema);