const express = require('express');
const Account = require('../models/accounts');
const isLoggedIn = require('./middleware/isLoggedIn');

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

module.exports = router;