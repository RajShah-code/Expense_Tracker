const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    amount: {
        type: Number,
        required: true,
        min: 0,
    },
    type: {
        type: String,
        enum: ['expense', 'income', 'transfer'],
        default: 'expense',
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
    },
    notes: {
        type: String,
        default: '',
    },
    goalId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Goal',
        default: null,
    },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);