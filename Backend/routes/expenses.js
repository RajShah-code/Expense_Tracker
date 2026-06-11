const express = require('express');
const Expense = require('../models/expense');
const Account = require('../models/accounts');
const Goal = require('../models/goals');
const User = require('../models/user');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(ensureAuthenticated);

// ─── GET ALL EXPENSES ─────────────────────────────────────────────────────────
// GET /api/expenses
router.get('/', async (req, res) => {
    try {
        const expenses = await Expense.find({ user: req.user._id })
            .sort({ date: -1 })
            .lean();
        return res.status(200).json(expenses);
    } catch (err) {
        console.error('GET /expenses error:', err);
        return res.status(500).json({ message: 'Failed to fetch expenses.' });
    }
});

// ─── CREATE EXPENSE ───────────────────────────────────────────────────────────
// POST /api/expenses
router.post('/', async (req, res) => {
    try {
        const { title, amount, category, accountId, date, notes, goalId, type } = req.body;

        if (!title || !amount || !category || !accountId || !date) {
            return res.status(400).json({ message: 'title, amount, category, accountId, and date are required.' });
        }

        const expense = new Expense({
            user: req.user._id,
            title: title.trim(),
            amount: Number(amount),
            type: type || 'expense',
            category: category.trim(),
            account: accountId,
            date: new Date(date),
            notes: notes || '',
            goalId: goalId || null,
        });

        await expense.save();

        // Deduct from the account balance
        await Account.findByIdAndUpdate(accountId, { $inc: { balance: -Number(amount) } });

        // Update savings goal if associated
        if (goalId) {
            await Goal.findByIdAndUpdate(goalId, { $inc: { currentAmount: Number(amount) } });
        }

        // Push reference to user
        await User.findByIdAndUpdate(req.user._id, { $push: { expenses: expense._id } });

        return res.status(201).json(expense);
    } catch (err) {
        console.error('POST /expenses error:', err);
        return res.status(500).json({ message: 'Failed to create expense.' });
    }
});

// ─── UPDATE EXPENSE ───────────────────────────────────────────────────────────
// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
    try {
        const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found.' });
        }

        const { title, amount, category, accountId, date, notes, goalId } = req.body;
        const oldAmount = expense.amount;
        const oldAccountId = expense.account.toString();
        const oldGoalId = expense.goalId ? expense.goalId.toString() : null;

        // Revert old balance change
        await Account.findByIdAndUpdate(oldAccountId, { $inc: { balance: oldAmount } });

        // Apply new balance change
        const newAccountId = accountId || oldAccountId;
        const newAmount = amount !== undefined ? Number(amount) : oldAmount;
        await Account.findByIdAndUpdate(newAccountId, { $inc: { balance: -newAmount } });

        // Reconcile goal updates
        const newGoalId = goalId !== undefined ? (goalId || null) : oldGoalId;
        if (oldGoalId && !newGoalId) {
            await Goal.findByIdAndUpdate(oldGoalId, { $inc: { currentAmount: -oldAmount } });
        } else if (!oldGoalId && newGoalId) {
            await Goal.findByIdAndUpdate(newGoalId, { $inc: { currentAmount: newAmount } });
        } else if (oldGoalId && newGoalId) {
            if (oldGoalId === newGoalId) {
                const diff = newAmount - oldAmount;
                if (diff !== 0) {
                    await Goal.findByIdAndUpdate(oldGoalId, { $inc: { currentAmount: diff } });
                }
            } else {
                await Goal.findByIdAndUpdate(oldGoalId, { $inc: { currentAmount: -oldAmount } });
                await Goal.findByIdAndUpdate(newGoalId, { $inc: { currentAmount: newAmount } });
            }
        }

        // Update expense record
        expense.title = title || expense.title;
        expense.amount = newAmount;
        expense.category = category || expense.category;
        expense.account = newAccountId;
        expense.date = date ? new Date(date) : expense.date;
        expense.notes = notes !== undefined ? notes : expense.notes;
        expense.goalId = newGoalId;

        await expense.save();
        return res.status(200).json(expense);
    } catch (err) {
        console.error('PUT /expenses/:id error:', err);
        return res.status(500).json({ message: 'Failed to update expense.' });
    }
});

// ─── DELETE EXPENSE ───────────────────────────────────────────────────────────
// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
    try {
        const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found.' });
        }

        // Restore balance to account
        await Account.findByIdAndUpdate(expense.account, { $inc: { balance: expense.amount } });

        // Remove reference from user
        await User.findByIdAndUpdate(req.user._id, { $pull: { expenses: expense._id } });

        // Revert savings goal contribution if present
        if (expense.goalId) {
            await Goal.findByIdAndUpdate(expense.goalId, { $inc: { currentAmount: -expense.amount } });
        }

        await expense.deleteOne();
        return res.status(200).json({ message: 'Expense deleted successfully.', id: req.params.id });
    } catch (err) {
        console.error('DELETE /expenses/:id error:', err);
        return res.status(500).json({ message: 'Failed to delete expense.' });
    }
});

module.exports = router;
