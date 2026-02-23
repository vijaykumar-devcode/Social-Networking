const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const Conversation = require('../models/Conversation');

// GET /api/admin/stats
const getStats = async (req, res, next) => {
    try {
        const [totalUsers, totalPosts, totalNotifications, totalConversations] = await Promise.all([
            User.countDocuments(),
            Post.countDocuments(),
            Notification.countDocuments(),
            Conversation.countDocuments(),
        ]);
        const recentUsers = await User.find().select('name username avatar role createdAt verified').sort({ createdAt: -1 }).limit(5);
        const recentPosts = await Post.find().populate('user', 'name username avatar').sort({ createdAt: -1 }).limit(5);
        res.json({
            success: true,
            stats: { totalUsers, totalPosts, totalNotifications, totalConversations },
            recentUsers,
            recentPosts,
        });
    } catch (err) { next(err); }
};

// GET /api/admin/users
const adminGetUsers = async (req, res, next) => {
    try {
        const { search, role, page = 1, limit = 20 } = req.query;
        const query = {};
        if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
        if (role) query.role = role;
        const users = await User.find(query).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
        const total = await User.countDocuments(query);
        res.json({ success: true, users, total });
    } catch (err) { next(err); }
};

// PUT /api/admin/users/:id/verify
const verifyUser = async (req, res, next) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, { verified: !req.body.verified }, { new: true }).select('-password');
        res.json({ success: true, user });
    } catch (err) { next(err); }
};

// DELETE /api/admin/posts/:id
const adminDeletePost = async (req, res, next) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Post removed by admin.' });
    } catch (err) { next(err); }
};

module.exports = { getStats, adminGetUsers, verifyUser, adminDeletePost };
