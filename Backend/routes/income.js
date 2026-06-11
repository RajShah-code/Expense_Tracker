const express = require('express');
const Income = require('../models/income');
const Account = require('../models/accounts');
const User = require('../models/user');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(ensureAuthenticated);

// ─── GET ALL INCOME ───────────────────────────────────────────────────────────
// GET /api/income
router.get('/', async (req, res) => {
    try {
        const incomes = await Income.find({ user: req.user._id })
            .sort({ date: -1 })
            .lean();
        return res.status(200).json(incomes);
    } catch (err) {
        console.error('GET /income error:', err);
        return res.status(500).json({ message: 'Failed to fetch income.' });
    }
});

// ─── CREATE INCOME ────────────────────────────────────────────────────────────
// POST /api/income
router.post('/', async (req, res) => {
    try {
        const { title, amount, category, accountId, date, notes } = req.body;

        if (!title || !amount || !category || !accountId || !date) {
            return res.status(400).json({ message: 'title, amount, category, accountId, and date are required.' });
        }

        const income = new Income({
            user: req.user._id,
            title: title.trim(),
            amount: Number(amount),
            category: category.trim(),
            account: accountId,
            date: new Date(date),
            notes: notes || '',
        });

        await income.save();

        // Credit the account balance
        await Account.findByIdAndUpdate(accountId, { $inc: { balance: Number(amount) } });

        // Push reference to user
        await User.findByIdAndUpdate(req.user._id, { $push: { income: income._id } });

        return res.status(201).json(income);
    } catch (err) {
        console.error('POST /income error:', err);
        return res.status(500).json({ message: 'Failed to create income entry.' });
    }
});

// ─── UPDATE INCOME ────────────────────────────────────────────────────────────
// PUT /api/income/:id
router.put('/:id', async (req, res) => {
    try {
        const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
        if (!income) {
            return res.status(404).json({ message: 'Income record not found.' });
        }

        const { title, amount, category, accountId, date, notes } = req.body;
        const oldAmount = income.amount;
        const oldAccountId = income.account.toString();

        // Revert old balance credit
        await Account.findByIdAndUpdate(oldAccountId, { $inc: { balance: -oldAmount } });

        // Apply new balance credit
        const newAccountId = accountId || oldAccountId;
        const newAmount = amount !== undefined ? Number(amount) : oldAmount;
        await Account.findByIdAndUpdate(newAccountId, { $inc: { balance: newAmount } });

        // Update record
        income.title = title || income.title;
        income.amount = newAmount;
        income.category = category || income.category;
        income.account = newAccountId;
        income.date = date ? new Date(date) : income.date;
        income.notes = notes !== undefined ? notes : income.notes;

        await income.save();
        return res.status(200).json(income);
    } catch (err) {
        console.error('PUT /income/:id error:', err);
        return res.status(500).json({ message: 'Failed to update income record.' });
    }
});

// ─── DELETE INCOME ────────────────────────────────────────────────────────────
// DELETE /api/income/:id
router.delete('/:id', async (req, res) => {
    try {
        const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
        if (!income) {
            return res.status(404).json({ message: 'Income record not found.' });
        }

        // Deduct balance from account
        await Account.findByIdAndUpdate(income.account, { $inc: { balance: -income.amount } });

        // Remove reference from user
        await User.findByIdAndUpdate(req.user._id, { $pull: { income: income._id } });

        await income.deleteOne();
        return res.status(200).json({ message: 'Income deleted successfully.', id: req.params.id });
    } catch (err) {
        console.error('DELETE /income/:id error:', err);
        return res.status(500).json({ message: 'Failed to delete income record.' });
    }
});

module.exports = router;
