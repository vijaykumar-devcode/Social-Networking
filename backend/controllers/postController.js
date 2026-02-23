const Post = require('../models/Post');
const Notification = require('../models/Notification');

const populate = (q) =>
    q.populate('user', 'name username avatar verified role')
        .populate('comments.user', 'name username avatar');

// GET /api/posts  (feed)
const getPosts = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, filter } = req.query;
        let query = {};
        if (filter === 'following' && req.user) {
            query = { user: { $in: [...req.user.following, req.user._id] } };
        }
        const posts = await populate(
            Post.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit))
        );
        const total = await Post.countDocuments(query);
        res.json({ success: true, posts, total });
    } catch (err) { next(err); }
};

// POST /api/posts
const createPost = async (req, res, next) => {
    try {
        const { content, tags } = req.body;
        if (!content?.trim()) return res.status(400).json({ success: false, message: 'Post content is required.' });
        const post = await Post.create({
            user: req.user._id,
            content,
            image: req.file ? `/uploads/${req.file.filename}` : null,
            tags: tags ? JSON.parse(tags) : [],
        });
        const populated = await populate(Post.findById(post._id));
        res.status(201).json({ success: true, post: populated });
    } catch (err) { next(err); }
};

// GET /api/posts/:id
const getPostById = async (req, res, next) => {
    try {
        const post = await populate(Post.findById(req.params.id));
        if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
        res.json({ success: true, post });
    } catch (err) { next(err); }
};

// DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
        const isOwner = post.user.toString() === req.user._id.toString();
        const isAdmin = ['Admin', 'Moderator'].includes(req.user.role);
        if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized.' });
        await post.deleteOne();
        res.json({ success: true, message: 'Post deleted.' });
    } catch (err) { next(err); }
};

// POST /api/posts/:id/like
const likePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
        const alreadyLiked = post.likes.includes(req.user._id);
        if (alreadyLiked) {
            post.likes.pull(req.user._id);
        } else {
            post.likes.push(req.user._id);
            // Notify post owner if not self-like
            if (post.user.toString() !== req.user._id.toString()) {
                await Notification.create({
                    recipient: post.user,
                    sender: req.user._id,
                    type: 'like',
                    content: `${req.user.name} liked your post.`,
                    post: post._id,
                    postSnippet: post.content.slice(0, 80),
                });
            }
        }
        await post.save();
        const populated = await populate(Post.findById(post._id));
        res.json({ success: true, post: populated, liked: !alreadyLiked });
    } catch (err) { next(err); }
};

// POST /api/posts/:id/comments
const addComment = async (req, res, next) => {
    try {
        const { content } = req.body;
        if (!content?.trim()) return res.status(400).json({ success: false, message: 'Comment cannot be empty.' });
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
        post.comments.push({ user: req.user._id, content });
        await post.save();
        // Notify post owner
        if (post.user.toString() !== req.user._id.toString()) {
            await Notification.create({
                recipient: post.user,
                sender: req.user._id,
                type: 'comment',
                content: `${req.user.name} commented on your post.`,
                post: post._id,
                postSnippet: content.slice(0, 80),
            });
        }
        const populated = await populate(Post.findById(post._id));
        res.status(201).json({ success: true, post: populated });
    } catch (err) { next(err); }
};

// DELETE /api/posts/:id/comments/:commentId
const deleteComment = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
        const comment = post.comments.id(req.params.commentId);
        if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });
        const isOwner = comment.user.toString() === req.user._id.toString();
        const isAdmin = ['Admin', 'Moderator'].includes(req.user.role);
        if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized.' });
        comment.deleteOne();
        await post.save();
        const populated = await populate(Post.findById(post._id));
        res.json({ success: true, post: populated });
    } catch (err) { next(err); }
};

module.exports = { getPosts, createPost, getPostById, deletePost, likePost, addComment, deleteComment };
