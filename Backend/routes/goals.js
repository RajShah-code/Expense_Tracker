const express = require('express');

const Goal = require('../models/goals');
const isLoggedIn = require('../middleware/isLoggedIn');

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get Goals
|--------------------------------------------------------------------------
*/

router.get('/', isLoggedIn, async (req, res) => {
    try {
        const goals = await Goal.find({
            user: req.user._id,
        });

        res.json(goals);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Create Goal
|--------------------------------------------------------------------------
*/

router.post('/', isLoggedIn, async (req, res) => {
    try {
        const goal = await Goal.create({
            ...req.body,
            user: req.user._id,
        });

        res.status(201).json(goal);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Update Goal
|--------------------------------------------------------------------------
*/

router.put('/:id', isLoggedIn, async (req, res) => {
    try {
        const goal = await Goal.findOneAndUpdate(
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

        res.json(goal);
    } catch (err) {
        res.status(500).json({
            message: err.message,
        });
    }
});

/*
|--------------------------------------------------------------------------
| Delete Goal
|--------------------------------------------------------------------------
*/

router.delete('/:id', isLoggedIn, async (req, res) => {
    try {
        await Goal.findOneAndDelete({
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