require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
const messageRoutes = require('./routes/messages');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

// ── Socket.io ────────────────────────────────────────────────────────────────
const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
});

const onlineUsers = new Map(); // userId → socketId

io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('user:online', (userId) => {
        onlineUsers.set(userId, socket.id);
        io.emit('users:online', Array.from(onlineUsers.keys()));
    });

    socket.on('message:send', (data) => {
        const { conversationId, message, recipientId } = data;
        const recipientSocket = onlineUsers.get(recipientId);
        if (recipientSocket) {
            io.to(recipientSocket).emit('message:receive', { conversationId, message });
        }
    });

    socket.on('notification:new', (data) => {
        const recipientSocket = onlineUsers.get(data.recipientId);
        if (recipientSocket) {
            io.to(recipientSocket).emit('notification:receive', data.notification);
        }
    });

    socket.on('typing:start', (data) => {
        const { conversationId, recipientId } = data;
        const recipientSocket = onlineUsers.get(recipientId);
        if (recipientSocket) io.to(recipientSocket).emit('typing:start', { conversationId });
    });

    socket.on('typing:stop', (data) => {
        const { conversationId, recipientId } = data;
        const recipientSocket = onlineUsers.get(recipientId);
        if (recipientSocket) io.to(recipientSocket).emit('typing:stop', { conversationId });
    });

    socket.on('disconnect', () => {
        for (const [userId, sId] of onlineUsers.entries()) {
            if (sId === socket.id) {
                onlineUsers.delete(userId);
                break;
            }
        }
        io.emit('users:online', Array.from(onlineUsers.keys()));
    });
});

// Attach io to app for use in controllers
app.set('io', io);
app.set('onlineUsers', onlineUsers);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { success: false, message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', limiter);

// Static files (uploaded images)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ success: true, message: '✅ SocialHub API is running.' }));

// ── Error Handler ─────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
        console.log(`📡 Socket.io enabled`);
    });
});
