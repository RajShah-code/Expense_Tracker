const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const LocalStrategy = require('passport-local').Strategy;
require('dotenv').config();

const User = require('./models/user');

const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const incomeRoutes = require('./routes/income');
const accountRoutes = require('./routes/accounts');
const goalRoutes = require('./routes/goals');

if (!process.env.MONGO_DB_URI) {
    throw new Error('MONGO_DB_URI is missing');
}

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite:
            process.env.NODE_ENV === 'production'
                ? 'none'
                : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    },
}));

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB Connected');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB Error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('⚠ MongoDB Disconnected');
});

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_DB_URI);

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

connectDB();

app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'FinTrack API running',
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/goals', goalRoutes);

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
    const path = require('path');
    app.use(express.static(path.join(__dirname, '../Frontend/dist')));

    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
            return next();
        }
        res.sendFile(path.join(__dirname, '../Frontend/dist/index.html'));
    });
}

app.use((req, res) => {
    res.status(404).json({
        message: `${req.method} ${req.path} not found`,
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        message: 'Internal Server Error',
    });
});