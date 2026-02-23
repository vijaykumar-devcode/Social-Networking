export const mockUsers = [
    {
        id: '1',
        name: 'John Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'Password@1',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        bio: 'Software Engineer & Photography Enthusiast',
        coverPhoto: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
        followers: ['2', '3'],
        following: ['2'],
        role: 'Admin',
        verified: true,
        interests: ['React', 'Web Design', 'Travel'],
    },
    {
        id: '2',
        name: 'Jane Smith',
        username: 'janesmith',
        email: 'jane@example.com',
        password: 'Password@2',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
        bio: 'UX Designer | Coffee Lover',
        coverPhoto: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1200',
        followers: ['1'],
        following: ['1', '3'],
        role: 'User',
        verified: false,
        interests: ['UX', 'Coffee', 'Art'],
    },
    {
        id: '3',
        name: 'Alice Johnson',
        username: 'alicej',
        email: 'alice@example.com',
        password: 'Password@3',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        bio: 'Moderator | Tech Geek',
        coverPhoto: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200',
        followers: ['2'],
        following: ['1'],
        role: 'Moderator',
        verified: true,
        interests: ['Tech', 'Gaming', 'Writing'],
    }
];

export const mockPosts = [
    {
        id: 'post-1',
        userId: '1',
        content: 'Just launched my new portfolio built with React 19! 🚀 #ReactJS #WebDev',
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
        likes: ['2', '3'],
        comments: [
            {
                id: 'c1',
                userId: '2',
                content: 'Looks amazing, John!',
                createdAt: new Date(Date.now() - 3600000).toISOString(),
            }
        ],
        shares: 2,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: 'post-2',
        userId: '2',
        content: 'Designing a new social media dashboard. What do you think about these colors?',
        image: 'https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800',
        likes: ['1'],
        comments: [],
        shares: 0,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    }
];

export const mockConversations = [
    {
        id: 'conv-1',
        participants: ['1', '2'],
        lastMessage: {
            text: 'Hey John, how is the project going?',
            senderId: '2',
            createdAt: new Date(Date.now() - 4000000).toISOString(),
        },
        messages: [
            { id: 'm1', text: 'Hi Jane!', senderId: '1', createdAt: new Date(Date.now() - 5000000).toISOString() },
            { id: 'm2', text: 'Hey John, how is the project going?', senderId: '2', createdAt: new Date(Date.now() - 4000000).toISOString() },
        ],
        updatedAt: new Date(Date.now() - 4000000).toISOString(),
    }
];

export const mockStatuses = [
    {
        id: 'status-2',
        userId: '2',
        viewedBy: [],
        updatedAt: new Date(Date.now() - 3600000).toISOString(),
        items: [
            {
                id: 'si-21',
                type: 'text',
                content: '✨ Shipping a brand new design system today! Super excited!',
                bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                emoji: '🎨',
                createdAt: new Date(Date.now() - 3600000).toISOString(),
            },
            {
                id: 'si-22',
                type: 'image',
                content: 'https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=600',
                bg: '#000',
                emoji: '',
                createdAt: new Date(Date.now() - 7200000).toISOString(),
            }
        ],
    },
    {
        id: 'status-3',
        userId: '3',
        viewedBy: [],
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
        items: [
            {
                id: 'si-31',
                type: 'text',
                content: '🚀 Just finished coding a new feature! Ready to push to production.',
                bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                emoji: '🔥',
                createdAt: new Date(Date.now() - 1800000).toISOString(),
            }
        ],
    }
];
