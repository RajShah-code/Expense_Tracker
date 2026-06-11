const express = require('express');
const passport = require('passport');
const User = require('../models/user');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();

// ─── SIGN UP ──────────────────────────────────────────────────────────────────
// POST /api/auth/signup
// Registers a new user via passport-local-mongoose, then auto-logs them in.
router.post('/signup', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Username, email, and password are required.' });
    }

    if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    try {
        const user = new User({ username: username.trim(), email: email.trim().toLowerCase() });
        const registeredUser = await User.register(user, password);

        // Auto-login after registration
        req.logIn(registeredUser, (loginErr) => {
            if (loginErr) {
                console.error('Login after signup failed:', loginErr);
                return res.status(500).json({ message: 'Login failed.' });
            }
            return res.status(201).json({
                message: 'Account created successfully.',
                user: {
                    id: registeredUser._id,
                    username: registeredUser.username,
                    email: registeredUser.email,
                },
            });
        });
    } catch (err) {
        if (err.name === 'MongoServerError' && err.code === 11000 && err.message.includes('email_1')) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }
        return res.status(409).json({ message: err.message });
    }
});

// ─── LOG IN ───────────────────────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', (req, res, next) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return res.status(500).json({ message: 'Internal server error.' });
        }
        if (!user) {
            return res.status(401).json({ message: info?.message || 'Invalid username or password.' });
        }

        req.logIn(user, (loginErr) => {
            if (loginErr) {
                return res.status(500).json({ message: 'Login failed. Please try again.' });
            }
            return res.status(200).json({
                message: 'Login successful.',
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            });
        });
    })(req, res, next);
});

// ─── LOG OUT ──────────────────────────────────────────────────────────────────
// POST /api/auth/logout
router.post('/logout', ensureAuthenticated, (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).json({ message: 'Logout failed.' });
        }
        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            return res.status(200).json({ message: 'Logged out successfully.' });
        });
    });
});

// ─── SESSION CHECK ────────────────────────────────────────────────────────────
// GET /api/auth/me
// Returns the current authenticated user. Used by frontend to restore session on refresh.
router.get('/me', ensureAuthenticated, (req, res) => {
    return res.status(200).json({
        user: {
            id: req.user._id,
            username: req.user.username,
            email: req.user.email,
        },
    });
});

module.exports = router;
