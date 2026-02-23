const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { formatUser } = require('../utils/helpers');

// GET /api/users
const getAllUsers = async (req, res, next) => {
    try {
        const { search, page = 1, limit = 20 } = req.query;
        const query = search
            ? { $or: [{ name: { $regex: search, $options: 'i' } }, { username: { $regex: search, $options: 'i' } }] }
            : {};
        const users = await User.find(query)
            .select('-password -passwordResetToken -passwordResetExpires')
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .sort({ createdAt: -1 });
        const total = await User.countDocuments(query);
        res.json({ success: true, users, total, page: Number(page), pages: Math.ceil(total / limit) });
    } catch (err) { next(err); }
};

// GET /api/users/suggestions
const getSuggestions = async (req, res, next) => {
    try {
        const currentUser = await User.findById(req.user._id);
        const exclude = [req.user._id, ...currentUser.following];
        const suggestions = await User.find({ _id: { $nin: exclude } })
            .select('name username avatar verified bio followers')
            .limit(6);
        res.json({ success: true, users: suggestions });
    } catch (err) { next(err); }
};

// GET /api/users/:id
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .populate('followers', 'name username avatar verified')
            .populate('following', 'name username avatar verified')
            .select('-password -passwordResetToken -passwordResetExpires');
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        res.json({ success: true, user });
    } catch (err) { next(err); }
};

// GET /api/users/username/:username
const getUserByUsername = async (req, res, next) => {
    try {
        const user = await User.findOne({ username: req.params.username.toLowerCase() })
            .populate('followers', 'name username avatar verified')
            .populate('following', 'name username avatar verified')
            .select('-password -passwordResetToken -passwordResetExpires');
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        res.json({ success: true, user });
    } catch (err) { next(err); }
};

// PUT /api/users/profile
const updateProfile = async (req, res, next) => {
    try {
        const { name, username, bio, location, website, interests } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (username) {
            const taken = await User.findOne({ username: username.toLowerCase(), _id: { $ne: req.user._id } });
            if (taken) return res.status(409).json({ success: false, message: 'Username already taken.' });
            updates.username = username.toLowerCase();
        }
        if (bio !== undefined) updates.bio = bio;
        if (location !== undefined) updates.location = location;
        if (website !== undefined) updates.website = website;
        if (interests) updates.interests = interests;
        if (req.file) updates.avatar = `/uploads/${req.file.filename}`;

        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
            .select('-password');
        res.json({ success: true, user });
    } catch (err) { next(err); }
};

// POST /api/users/:id/follow
const toggleFollow = async (req, res, next) => {
    try {
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot follow yourself.' });
        }
        const target = await User.findById(req.params.id);
        if (!target) return res.status(404).json({ success: false, message: 'User not found.' });

        const me = await User.findById(req.user._id);
        const isFollowing = me.following.includes(req.params.id);

        if (isFollowing) {
            // Unfollow
            me.following.pull(req.params.id);
            target.followers.pull(req.user._id);
        } else {
            // Follow
            me.following.push(req.params.id);
            target.followers.push(req.user._id);
            // Create notification
            await Notification.create({
                recipient: target._id,
                sender: req.user._id,
                type: 'follow',
                content: `${req.user.name} started following you.`,
            });
        }
        await me.save();
        await target.save();

        res.json({
            success: true,
            following: !isFollowing,
            followingCount: me.following.length,
            followerCount: target.followers.length,
        });
    } catch (err) { next(err); }
};

// GET /api/users/:id/posts
const getUserPosts = async (req, res, next) => {
    try {
        const posts = await Post.find({ user: req.params.id })
            .populate('user', 'name username avatar verified')
            .populate('comments.user', 'name username avatar')
            .sort({ createdAt: -1 });
        res.json({ success: true, posts });
    } catch (err) { next(err); }
};

// ADMIN: DELETE /api/users/:id
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        // Clean up their posts too
        await Post.deleteMany({ user: req.params.id });
        res.json({ success: true, message: 'User deleted.' });
    } catch (err) { next(err); }
};

// ADMIN: PUT /api/users/:id/role
const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        res.json({ success: true, user });
    } catch (err) { next(err); }
};

module.exports = { getAllUsers, getSuggestions, getUserById, getUserByUsername, updateProfile, toggleFollow, getUserPosts, deleteUser, updateUserRole };
