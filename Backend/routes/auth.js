const express = require('express');
const passport = require('passport');
const User = require('../models/user');
const Account = require('../models/accounts');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Register
|--------------------------------------------------------------------------
*/

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists',
            });
        }

        const user = new User({
            email,
        });

        const registeredUser = await User.register(
            user,
            password
        );

        // Automatically create a default, undeletable Cash account for the new user
        await Account.create({
            user: registeredUser._id,
            name: 'Cash',
            type: 'Cash',
            balance: 0,
            color: 'emerald',
            icon: 'FiPocket',
            isDeletable: false,
            pinned: true,
        });

        req.login(registeredUser, (err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Registration successful but login failed',
                });
            }

            return res.status(201).json({
                success: true,
                user: registeredUser,
            });
        });
    } catch (err) {
        console.error(err);

        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        req.login(user, (err) => {
            if (err) {
                return next(err);
            }

            return res.json({
                success: true,
                user,
            });
        });
    })(req, res, next);
});

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

router.post('/logout', (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }

        res.json({
            success: true,
            message: 'Logged out successfully',
        });
    });
});

/*
|--------------------------------------------------------------------------
| Current User
|--------------------------------------------------------------------------
*/

router.get('/me', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            success: false,
        });
    }

    res.json({
        success: true,
        user: req.user,
    });
});

module.exports = router;