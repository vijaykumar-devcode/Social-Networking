require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Post = require('./models/Post');
const Conversation = require('./models/Conversation');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Post.deleteMany({});
        await Conversation.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create users
        const john = await User.create({
            name: 'John Doe',
            username: 'johndoe',
            email: 'john@example.com',
            password: 'Password@1',
            bio: 'Software Engineer & Photography Enthusiast',
            coverPhoto: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
            role: 'Admin',
            verified: true,
            interests: ['React', 'Web Design', 'Travel'],
        });

        const jane = await User.create({
            name: 'Jane Smith',
            username: 'janesmith',
            email: 'jane@example.com',
            password: 'Password@2',
            bio: 'UX Designer | Coffee Lover',
            coverPhoto: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
            role: 'User',
            verified: false,
            interests: ['UX', 'Coffee', 'Art'],
        });

        const alice = await User.create({
            name: 'Alice Johnson',
            username: 'alicej',
            email: 'alice@example.com',
            password: 'Password@3',
            bio: 'Moderator | Tech Geek',
            coverPhoto: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
            role: 'Moderator',
            verified: true,
            interests: ['Tech', 'Gaming', 'Writing'],
        });

        // Set up follow relationships
        john.following.push(jane._id);
        jane.followers.push(john._id);
        john.followers.push(jane._id, alice._id);
        jane.following.push(john._id, alice._id);
        alice.followers.push(jane._id);
        alice.following.push(john._id);
        await john.save();
        await jane.save();
        await alice.save();

        // Create posts
        const post1 = await Post.create({
            user: john._id,
            content: 'Just launched my new portfolio built with React 19! 🚀 #ReactJS #WebDev',
            image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
            likes: [jane._id, alice._id],
            tags: ['ReactJS', 'WebDev'],
        });

        const post2 = await Post.create({
            user: jane._id,
            content: 'Designing a new social media dashboard. What do you think about these colors? 🎨 #UXDesign',
            image: 'https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800',
            likes: [john._id],
            tags: ['UXDesign'],
        });

        const post3 = await Post.create({
            user: alice._id,
            content: 'Just finished reviewing 50+ pull requests this week. Being a moderator is a full-time job! 💪 #OpenSource',
            likes: [john._id, jane._id],
            tags: ['OpenSource'],
        });

        // Add comment to post1
        post1.comments.push({ user: jane._id, content: 'Looks amazing, John! 🔥' });
        await post1.save();

        // Create a conversation
        await Conversation.create({
            participants: [john._id, jane._id],
            messages: [
                { sender: jane._id, text: 'Hi John!' },
                { sender: john._id, text: 'Hey Jane! How is the project going?' },
                { sender: jane._id, text: 'Great progress! Almost done with the design system.' },
            ],
            lastMessage: { text: 'Great progress! Almost done with the design system.', sender: jane._id, createdAt: new Date() },
        });

        console.log('✅ Seed data created successfully!');
        console.log('');
        console.log('📋 Demo Accounts:');
        console.log('  Admin:     john@example.com  / Password@1');
        console.log('  User:      jane@example.com  / Password@2');
        console.log('  Moderator: alice@example.com / Password@3');
        console.log('');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err.message);
        process.exit(1);
    }
};

seed();
