/**
 * Authentication middleware.
 * Checks if the current session has an authenticated user.
 * Attach to any route that requires login.
 */
module.exports.ensureAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({ message: 'Unauthorized. Please log in.' });
};
