const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const LocalStrategy = require('passport-local').Strategy;
require('dotenv').config();

const User = require('./models/user');

// ─── Route imports ─────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const incomeRoutes = require('./routes/income');
const accountRoutes = require('./routes/accounts');
const goalRoutes = require('./routes/goals');

const app = express();

// ─── CORS ──────────────────────────────────────────────────────────────────
// Allow the Vite dev server and production frontend to send credentials (cookies)
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

// ─── Core middleware ───────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Session ───────────────────────────────────────────────────────────────
app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback_secret_change_me',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    },
}));

// ─── Passport ──────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ─── MongoDB Connection ────────────────────────────────────────────────────
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_DB_URI);
        console.log('✅ Connected to MongoDB');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        console.error('   ⚠ Check MongoDB Atlas → Network Access → IP Whitelist (add 0.0.0.0/0 for dev).');
        // Don't exit — allow the process to stay up so you can see the error message
        // Routes will return 500 until DB reconnects
    }
}
connectDB();

// ─── Health check ──────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'FinTrack API is running.' });
});

// ─── API Routes ────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/goals', goalRoutes);

// ─── 404 fallback ──────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
});

// ─── Global error handler ──────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error.' });
});

// ─── Start server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
