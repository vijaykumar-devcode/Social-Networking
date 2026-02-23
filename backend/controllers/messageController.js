const Conversation = require('../models/Conversation');

// GET /api/messages
const getConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find({ participants: req.user._id })
            .populate('participants', 'name username avatar verified')
            .populate('lastMessage.sender', 'name username avatar')
            .sort({ updatedAt: -1 });
        res.json({ success: true, conversations });
    } catch (err) { next(err); }
};

// GET /api/messages/:conversationId
const getMessages = async (req, res, next) => {
    try {
        const conv = await Conversation.findById(req.params.conversationId)
            .populate('participants', 'name username avatar verified')
            .populate('messages.sender', 'name username avatar');
        if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found.' });
        if (!conv.participants.some(p => p._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ success: false, message: 'Not a participant.' });
        }
        res.json({ success: true, conversation: conv });
    } catch (err) { next(err); }
};

// POST /api/messages/:conversationId
const sendMessage = async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text?.trim()) return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
        const conv = await Conversation.findById(req.params.conversationId);
        if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found.' });
        if (!conv.participants.includes(req.user._id)) {
            return res.status(403).json({ success: false, message: 'Not a participant.' });
        }
        const message = { sender: req.user._id, text };
        conv.messages.push(message);
        conv.lastMessage = { text, sender: req.user._id, createdAt: new Date() };
        await conv.save();
        const updated = await Conversation.findById(conv._id)
            .populate('participants', 'name username avatar verified')
            .populate('messages.sender', 'name username avatar');
        const newMsg = updated.messages[updated.messages.length - 1];
        res.status(201).json({ success: true, message: newMsg, conversation: updated });
    } catch (err) { next(err); }
};

// POST /api/messages/start  — start or get existing conversation
const startConversation = async (req, res, next) => {
    try {
        const { recipientId } = req.body;
        if (recipientId === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Cannot message yourself.' });
        }
        let conv = await Conversation.findOne({
            participants: { $all: [req.user._id, recipientId], $size: 2 },
        }).populate('participants', 'name username avatar verified');

        if (!conv) {
            conv = await Conversation.create({ participants: [req.user._id, recipientId] });
            conv = await Conversation.findById(conv._id).populate('participants', 'name username avatar verified');
        }
        res.json({ success: true, conversation: conv });
    } catch (err) { next(err); }
};

module.exports = { getConversations, getMessages, sendMessage, startConversation };
