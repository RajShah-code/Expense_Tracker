const express = require('express');
const Account = require('../models/accounts');
const isLoggedIn = require('../middleware/isLoggedIn');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get All Accounts
|--------------------------------------------------------------------------
*/

router.get('/', isLoggedIn, async (req, res) => {
    try {
        const accounts = await Account.find({
            user: req.user._id,
        });

        res.json(accounts);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Create Account
|--------------------------------------------------------------------------
*/

router.post('/', isLoggedIn, async (req, res) => {
    try {
        const account = await Account.create({
            ...req.body,
            user: req.user._id,
        });

        res.status(201).json(account);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Update Account
|--------------------------------------------------------------------------
*/

router.put('/:id', isLoggedIn, async (req, res) => {
    try {
        const account = await Account.findOneAndUpdate(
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

        res.json(account);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Delete Account
|--------------------------------------------------------------------------
*/

router.delete('/:id', isLoggedIn, async (req, res) => {
    try {
        await Account.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id,
        });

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
| Transfer Funds
|--------------------------------------------------------------------------
*/

router.post('/transfer', isLoggedIn, async (req, res) => {
    try {
        const { fromAccountId, toAccountId, amount } = req.body;
        const amt = Number(amount);

        if (isNaN(amt) || amt <= 0) {
            return res.status(400).json({
                message: 'Invalid transfer amount',
            });
        }

        const fromAccount = await Account.findOne({
            _id: fromAccountId,
            user: req.user._id,
        });
        const toAccount = await Account.findOne({
            _id: toAccountId,
            user: req.user._id,
        });

        if (!fromAccount || !toAccount) {
            return res.status(404).json({
                message: 'One or both accounts not found',
            });
        }

        if (fromAccount.balance < amt) {
            return res.status(400).json({
                message: 'Insufficient balance in source account',
            });
        }

        // Deduct from source and add to destination
        fromAccount.balance -= amt;
        toAccount.balance += amt;

        await fromAccount.save();
        await toAccount.save();

        res.json({
            success: true,
            fromAccount,
            toAccount,
        });
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

module.exports = router;