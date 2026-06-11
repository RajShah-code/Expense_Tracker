const express = require('express');

const Expense = require('../models/expense');
const Account = require('../models/accounts');

const isLoggedIn = require('./middleware/isLoggedIn');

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

module.exports = router;