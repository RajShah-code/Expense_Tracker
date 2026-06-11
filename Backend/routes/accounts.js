const express = require('express');
const Account = require('../models/accounts');
const Expense = require('../models/expense');
const Income = require('../models/income');
const Goal = require('../models/goals');
const User = require('../models/user');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(ensureAuthenticated);

// ─── GET ALL ACCOUNTS ─────────────────────────────────────────────────────────
// GET /api/accounts
router.get('/', async (req, res) => {
    try {
        const accounts = await Account.find({ user: req.user._id }).lean();
        return res.status(200).json(accounts);
    } catch (err) {
        console.error('GET /accounts error:', err);
        return res.status(500).json({ message: 'Failed to fetch accounts.' });
    }
});

// ─── CREATE ACCOUNT ───────────────────────────────────────────────────────────
// POST /api/accounts
router.post('/', async (req, res) => {
    try {
        const { name, type, balance, color, icon } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Account name is required.' });
        }

        const account = new Account({
            user: req.user._id,
            name: name.trim(),
            type: type || 'Cash',
            balance: Number(balance) || 0,
            color: color || 'emerald',
            icon: icon || 'FiPocket',
            pinned: false,
            hidden: false,
            isDeletable: true,
        });

        await account.save();

        // Push reference to user
        await User.findByIdAndUpdate(req.user._id, { $push: { accounts: account._id } });

        return res.status(201).json(account);
    } catch (err) {
        console.error('POST /accounts error:', err);
        return res.status(500).json({ message: 'Failed to create account.' });
    }
});

// ─── UPDATE ACCOUNT ───────────────────────────────────────────────────────────
// PUT /api/accounts/:id
router.put('/:id', async (req, res) => {
    try {
        const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found.' });
        }

        const { name, type, balance, color, icon, pinned, hidden } = req.body;

        if (name !== undefined) account.name = name.trim();
        if (type !== undefined) account.type = type;
        if (balance !== undefined) account.balance = Number(balance);
        if (color !== undefined) account.color = color;
        if (icon !== undefined) account.icon = icon;
        if (pinned !== undefined) account.pinned = pinned;
        if (hidden !== undefined) account.hidden = hidden;

        await account.save();
        return res.status(200).json(account);
    } catch (err) {
        console.error('PUT /accounts/:id error:', err);
        return res.status(500).json({ message: 'Failed to update account.' });
    }
});

// ─── DELETE ACCOUNT ───────────────────────────────────────────────────────────
// DELETE /api/accounts/:id
router.delete('/:id', async (req, res) => {
    try {
        const account = await Account.findOne({ _id: req.params.id, user: req.user._id });
        if (!account) {
            return res.status(404).json({ message: 'Account not found.' });
        }

        if (!account.isDeletable) {
            return res.status(403).json({ message: 'This account cannot be deleted.' });
        }

        // Handle cascading deletes for expenses
        const expenses = await Expense.find({ user: req.user._id, account: account._id });
        for (const exp of expenses) {
            // Revert goal contributions
            if (exp.goalId) {
                await Goal.findByIdAndUpdate(exp.goalId, { $inc: { currentAmount: -exp.amount } });
            }
            // Pull from user references
            await User.findByIdAndUpdate(req.user._id, { $pull: { expenses: exp._id } });
            await exp.deleteOne();
        }

        // Handle cascading deletes for incomes
        const incomes = await Income.find({ user: req.user._id, account: account._id });
        for (const inc of incomes) {
            await User.findByIdAndUpdate(req.user._id, { $pull: { income: inc._id } });
            await inc.deleteOne();
        }

        // Remove reference from user
        await User.findByIdAndUpdate(req.user._id, { $pull: { accounts: account._id } });

        await account.deleteOne();
        return res.status(200).json({ message: 'Account deleted successfully.', id: req.params.id });
    } catch (err) {
        console.error('DELETE /accounts/:id error:', err);
        return res.status(500).json({ message: 'Failed to delete account.' });
    }
});

// ─── TRANSFER FUNDS ───────────────────────────────────────────────────────────
// POST /api/accounts/transfer
router.post('/transfer', async (req, res) => {
    try {
        const { fromAccountId, toAccountId, amount } = req.body;

        if (!fromAccountId || !toAccountId || !amount) {
            return res.status(400).json({ message: 'fromAccountId, toAccountId, and amount are required.' });
        }
        if (fromAccountId === toAccountId) {
            return res.status(400).json({ message: 'Source and target accounts cannot be the same.' });
        }

        const amt = Number(amount);
        if (isNaN(amt) || amt <= 0) {
            return res.status(400).json({ message: 'Amount must be a positive number.' });
        }

        const [fromAccount, toAccount] = await Promise.all([
            Account.findOne({ _id: fromAccountId, user: req.user._id }),
            Account.findOne({ _id: toAccountId, user: req.user._id }),
        ]);

        if (!fromAccount || !toAccount) {
            return res.status(404).json({ message: 'One or both accounts not found.' });
        }

        // Update balances atomically
        await Promise.all([
            Account.findByIdAndUpdate(fromAccountId, { $inc: { balance: -amt } }),
            Account.findByIdAndUpdate(toAccountId, { $inc: { balance: amt } }),
        ]);

        // Fetch updated accounts to return fresh state
        const [updatedFrom, updatedTo] = await Promise.all([
            Account.findById(fromAccountId).lean(),
            Account.findById(toAccountId).lean(),
        ]);

        return res.status(200).json({
            message: 'Transfer completed successfully.',
            fromAccount: updatedFrom,
            toAccount: updatedTo,
        });
    } catch (err) {
        console.error('POST /accounts/transfer error:', err);
        return res.status(500).json({ message: 'Transfer failed.' });
    }
});

module.exports = router;
