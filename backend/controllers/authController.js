const crypto = require('crypto');
const User = require('../models/User');
const { generateToken, generateResetToken, formatUser } = require('../utils/helpers');
const { sendPasswordResetEmail } = require('../utils/email');

// POST /api/auth/register
const register = async (req, res, next) => {
    try {
        const { name, username, email, password } = req.body;
        const existingEmail = await User.findOne({ email: email.toLowerCase() });
        if (existingEmail) return res.status(409).json({ success: false, message: 'Email already in use.' });
        const existingUsername = await User.findOne({ username: username.toLowerCase() });
        if (existingUsername) return res.status(409).json({ success: false, message: 'Username already taken.' });

        const user = await User.create({ name, username: username.toLowerCase(), email: email.toLowerCase(), password });
        const token = generateToken(user._id);
        res.status(201).json({ success: true, token, user: formatUser(user) });
    } catch (err) { next(err); }
};

// POST /api/auth/login
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }
        const token = generateToken(user._id);
        res.json({ success: true, token, user: formatUser(user) });
    } catch (err) { next(err); }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('followers', 'name username avatar')
            .populate('following', 'name username avatar');
        res.json({ success: true, user: formatUser(user) });
    } catch (err) { next(err); }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase() });
        if (!user) return res.status(404).json({ success: false, message: 'No account found with that email address.' });

        const token = generateResetToken(); // 6-char token
        user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
        user.passwordResetExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
        await user.save({ validateBeforeSave: false });

        try {
            await sendPasswordResetEmail(user.email, token, user.name);
            res.json({ success: true, message: 'Reset token sent to your email.' });
        } catch (emailErr) {
            // If email fails, still return the token so the app doesn't break
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save({ validateBeforeSave: false });
            console.error('Email send failed:', emailErr.message);
            res.status(500).json({ success: false, message: 'Failed to send reset email. Check your email config in .env.' });
        }
    } catch (err) { next(err); }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res, next) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) return res.status(400).json({ success: false, message: 'Token and new password are required.' });

        const hashedToken = crypto.createHash('sha256').update(token.toUpperCase()).digest('hex');
        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() },
        });

        if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });

        user.password = password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        const newToken = generateToken(user._id);
        res.json({ success: true, message: 'Password reset successfully!', token: newToken, user: formatUser(user) });
    } catch (err) { next(err); }
};

// POST /api/auth/change-password (logged in)
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+password');
        if (!(await user.comparePassword(currentPassword))) {
            return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
        }
        user.password = newPassword;
        await user.save();
        res.json({ success: true, message: 'Password changed successfully.' });
    } catch (err) { next(err); }
};

module.exports = { register, login, getMe, forgotPassword, resetPassword, changePassword };
