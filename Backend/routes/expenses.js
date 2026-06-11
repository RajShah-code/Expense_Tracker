const express = require('express');

const Expense = require('../models/expense');
const Account = require('../models/accounts');
const Goal = require('../models/goals');

const isLoggedIn = require('../middleware/isLoggedIn');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get Expenses
|--------------------------------------------------------------------------
*/

router.get('/', isLoggedIn, async (req, res) => {
    try {
        const expenses = await Expense.find({
            user: req.user._id,
        })
            .populate('account')
            .sort({ date: -1 });

        res.json(expenses);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Create Expense
|--------------------------------------------------------------------------
*/

router.post('/', isLoggedIn, async (req, res) => {
    try {
        const expense = await Expense.create({
            ...req.body,
            user: req.user._id,
        });

        await Account.findByIdAndUpdate(
            req.body.account,
            {
                $inc: {
                    balance: -expense.amount,
                },
            }
        );

        if (expense.goalId) {
            await Goal.findByIdAndUpdate(
                expense.goalId,
                {
                    $inc: {
                        currentAmount: expense.amount,
                    },
                }
            );
        }

        res.status(201).json(expense);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Delete Expense
|--------------------------------------------------------------------------
*/

router.delete('/:id', isLoggedIn, async (req, res) => {
    try {
        const expense = await Expense.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found',
            });
        }

        await Account.findByIdAndUpdate(
            expense.account,
            {
                $inc: {
                    balance: expense.amount,
                },
            }
        );

        if (expense.goalId) {
            await Goal.findByIdAndUpdate(
                expense.goalId,
                {
                    $inc: {
                        currentAmount: -expense.amount,
                    },
                }
            );
        }

        await Expense.findByIdAndDelete(expense._id);

        res.json({
            success: true,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Update Expense
|--------------------------------------------------------------------------
*/

router.put('/:id', isLoggedIn, async (req, res) => {
    try {
        const oldExpense = await Expense.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!oldExpense) {
            return res.status(404).json({
                message: 'Expense not found',
            });
        }

        const newExpense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id,
            },
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        // Adjust Account balance
        const oldAccount = oldExpense.account.toString();
        const newAccount = (req.body.account || oldExpense.account).toString();

        if (oldAccount === newAccount) {
            const diff = newExpense.amount - oldExpense.amount;
            await Account.findByIdAndUpdate(oldAccount, {
                $inc: { balance: -diff },
            });
        } else {
            await Account.findByIdAndUpdate(oldAccount, {
                $inc: { balance: oldExpense.amount },
            });
            await Account.findByIdAndUpdate(newAccount, {
                $inc: { balance: -newExpense.amount },
            });
        }

        // Adjust Goal currentAmount if goalId is present
        const oldGoalId = oldExpense.goalId ? oldExpense.goalId.toString() : null;
        const newGoalId = req.body.goalId ? req.body.goalId.toString() : null;

        if (oldGoalId === newGoalId) {
            if (oldGoalId) {
                const diff = newExpense.amount - oldExpense.amount;
                await Goal.findByIdAndUpdate(oldGoalId, {
                    $inc: { currentAmount: diff },
                });
            }
        } else {
            if (oldGoalId) {
                await Goal.findByIdAndUpdate(oldGoalId, {
                    $inc: { currentAmount: -oldExpense.amount },
                });
            }
            if (newGoalId) {
                await Goal.findByIdAndUpdate(newGoalId, {
                    $inc: { currentAmount: newExpense.amount },
                });
            }
        }

        res.json(newExpense);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

module.exports = router;