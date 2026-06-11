const express = require('express');
const Goal = require('../models/goals');
const Expense = require('../models/expense');
const User = require('../models/user');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(ensureAuthenticated);

// ─── GET ALL GOALS ────────────────────────────────────────────────────────────
// GET /api/goals
router.get('/', async (req, res) => {
    try {
        const goals = await Goal.find({ user: req.user._id }).lean();
        return res.status(200).json(goals);
    } catch (err) {
        console.error('GET /goals error:', err);
        return res.status(500).json({ message: 'Failed to fetch goals.' });
    }
});

// ─── CREATE GOAL ──────────────────────────────────────────────────────────────
// POST /api/goals
router.post('/', async (req, res) => {
    try {
        const { name, targetAmount, currentAmount, targetDate, priority } = req.body;

        if (!name || !targetAmount || !targetDate) {
            return res.status(400).json({ message: 'name, targetAmount, and targetDate are required.' });
        }

        const goal = new Goal({
            user: req.user._id,
            name: name.trim(),
            targetAmount: Number(targetAmount),
            currentAmount: Number(currentAmount) || 0,
            targetDate: new Date(targetDate),
            priority: priority || 'medium',
        });

        await goal.save();

        // Push reference to user
        await User.findByIdAndUpdate(req.user._id, { $push: { goals: goal._id } });

        return res.status(201).json(goal);
    } catch (err) {
        console.error('POST /goals error:', err);
        return res.status(500).json({ message: 'Failed to create goal.' });
    }
});

// ─── UPDATE GOAL ──────────────────────────────────────────────────────────────
// PUT /api/goals/:id
router.put('/:id', async (req, res) => {
    try {
        const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
        if (!goal) {
            return res.status(404).json({ message: 'Goal not found.' });
        }

        const { name, targetAmount, currentAmount, targetDate, priority } = req.body;

        if (name !== undefined) goal.name = name.trim();
        if (targetAmount !== undefined) goal.targetAmount = Number(targetAmount);
        if (currentAmount !== undefined) goal.currentAmount = Number(currentAmount);
        if (targetDate !== undefined) goal.targetDate = new Date(targetDate);
        if (priority !== undefined) goal.priority = priority;

        await goal.save();
        return res.status(200).json(goal);
    } catch (err) {
        console.error('PUT /goals/:id error:', err);
        return res.status(500).json({ message: 'Failed to update goal.' });
    }
});

// ─── DELETE GOAL ──────────────────────────────────────────────────────────────
// DELETE /api/goals/:id
router.delete('/:id', async (req, res) => {
    try {
        const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
        if (!goal) {
            return res.status(404).json({ message: 'Goal not found.' });
        }

        // Nullify goalId in associated expenses
        await Expense.updateMany({ user: req.user._id, goalId: goal._id }, { $set: { goalId: null } });

        // Remove reference from user
        await User.findByIdAndUpdate(req.user._id, { $pull: { goals: goal._id } });

        await goal.deleteOne();
        return res.status(200).json({ message: 'Goal deleted successfully.', id: req.params.id });
    } catch (err) {
        console.error('DELETE /goals/:id error:', err);
        return res.status(500).json({ message: 'Failed to delete goal.' });
    }
});

module.exports = router;
