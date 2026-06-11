const express = require('express');

const Income = require('../models/income');
const Account = require('../models/accounts');

const isLoggedIn = require('./middleware/isLoggedIn');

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

module.exports = router;