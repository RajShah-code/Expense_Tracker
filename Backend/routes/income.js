const express = require('express');

const Income = require('../models/income');
const Account = require('../models/accounts');

const isLoggedIn = require('../middleware/isLoggedIn');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get Income
|--------------------------------------------------------------------------
*/

router.get('/', isLoggedIn, async (req, res) => {
    try {
        const income = await Income.find({
            user: req.user._id,
        })
            .populate('account')
            .sort({ date: -1 });

        res.json(income);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Create Income
|--------------------------------------------------------------------------
*/

router.post('/', isLoggedIn, async (req, res) => {
    try {
        const income = await Income.create({
            ...req.body,
            user: req.user._id,
        });

        await Account.findByIdAndUpdate(
            req.body.account,
            {
                $inc: {
                    balance: income.amount,
                },
            }
        );

        res.status(201).json(income);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Delete Income
|--------------------------------------------------------------------------
*/

router.delete('/:id', isLoggedIn, async (req, res) => {
    try {
        const income = await Income.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!income) {
            return res.status(404).json({
                message: 'Income not found',
            });
        }

        await Account.findByIdAndUpdate(
            income.account,
            {
                $inc: {
                    balance: -income.amount,
                },
            }
        );

        await Income.findByIdAndDelete(income._id);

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
| Update Income
|--------------------------------------------------------------------------
*/

router.put('/:id', isLoggedIn, async (req, res) => {
    try {
        const oldIncome = await Income.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!oldIncome) {
            return res.status(404).json({
                message: 'Income not found',
            });
        }

        const newIncome = await Income.findOneAndUpdate(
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
        const oldAccount = oldIncome.account.toString();
        const newAccount = (req.body.account || oldIncome.account).toString();

        if (oldAccount === newAccount) {
            const diff = newIncome.amount - oldIncome.amount;
            await Account.findByIdAndUpdate(oldAccount, {
                $inc: { balance: diff },
            });
        } else {
            await Account.findByIdAndUpdate(oldAccount, {
                $inc: { balance: -oldIncome.amount },
            });
            await Account.findByIdAndUpdate(newAccount, {
                $inc: { balance: newIncome.amount },
            });
        }

        res.json(newIncome);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

module.exports = router;