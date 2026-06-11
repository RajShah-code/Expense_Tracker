const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose').default;

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    budget: {
        type: Number,
        default: 50000,
    },
    expenses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Expense',
    }],
    income: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Income',
    }],
    accounts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
    }],
    goals: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Goal',
    }],
}, { timestamps: true });

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', userSchema);