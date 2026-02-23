// ─── Real API client — talks to Express/MongoDB backend ──────────────────────
// Falls back gracefully if the backend is unreachable.

const BASE_URL = '/api'; // proxied by Vite → http://localhost:5000

// ── Token helpers ─────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('token');
const authHeader = () => ({ Authorization: `Bearer ${getToken()}` });

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(method, path, body, isFormData = false) {
    const headers = { ...authHeader() };
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const config = {
        method,
        headers,
        body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    };

    const res = await fetch(`${BASE_URL}${path}`, config);
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
}

const get = (path) => request('GET', path);
const post = (path, body, isFormData) => request('POST', path, body, isFormData);
const put = (path, body) => request('PUT', path, body);
const del = (path) => request('DELETE', path);

// ── Normalise a MongoDB user object so the rest of the UI still works ─────────
// The old localStorage users used `id` (string). MongoDB uses `_id`.
// We expose BOTH so legacy checks (user.id) keep working.
export const normaliseUser = (u) => {
    if (!u) return u;
    const obj = { ...u };
    if (!obj.id && obj._id) obj.id = obj._id.toString();
    // Normalise nested followers / following arrays
    if (Array.isArray(obj.followers)) obj.followers = obj.followers.map(f => (typeof f === 'object' ? f._id?.toString() ?? f.id : f));
    if (Array.isArray(obj.following)) obj.following = obj.following.map(f => (typeof f === 'object' ? f._id?.toString() ?? f.id : f));
    return obj;
};

// Normalise a post so post.userId / post.user.id are consistent
export const normalisePost = (p) => {
    if (!p) return p;
    const obj = { ...p };
    if (!obj.id && obj._id) obj.id = obj._id.toString();
    if (obj.user && typeof obj.user === 'object') {
        if (!obj.user.id) obj.user.id = obj.user._id?.toString();
        obj.userId = obj.user.id; // legacy compat
    }
    if (Array.isArray(obj.likes)) {
        obj.likes = obj.likes.map(l => (typeof l === 'object' ? l._id?.toString() ?? l.id : l));
    }
    if (Array.isArray(obj.comments)) {
        obj.comments = obj.comments.map(c => {
            const nc = { ...c };
            if (!nc.id && nc._id) nc.id = nc._id.toString();
            if (nc.user && typeof nc.user === 'object' && !nc.user.id) nc.user.id = nc.user._id?.toString();
            return nc;
        });
    }
    return obj;
};

// ── Public API object ─────────────────────────────────────────────────────────
export const api = {
    // ── Auth ──────────────────────────────────────────────────────────────────
    login: async (email, password) => {
        const data = await post('/auth/login', { email, password });
        return { user: normaliseUser(data.user), token: data.token };
    },

    signup: async (userData) => {
        const data = await post('/auth/register', userData);
        return { user: normaliseUser(data.user), token: data.token };
    },

    getMe: async () => {
        const data = await get('/auth/me');
        return normaliseUser(data.user);
    },

    requestPasswordReset: async (email) => {
        // Backend sends a real email with the token
        await post('/auth/forgot-password', { email });
        // Indicate the email was dispatched (no token returned to client for security)
        return { emailSent: true };
    },

    resetPassword: async (token, newPassword) => {
        const data = await post('/auth/reset-password', { token, password: newPassword });
        return data;
    },

    changePassword: async (currentPassword, newPassword) => {
        return await put('/auth/change-password', { currentPassword, newPassword });
    },

    // ── Posts ─────────────────────────────────────────────────────────────────
    getPosts: async (filter) => {
        const qs = filter ? `?filter=${filter}` : '';
        const data = await get(`/posts${qs}`);
        return (data.posts || []).map(normalisePost);
    },

    createPost: async (postData) => {
        // postData may contain: content, image (File), tags
        if (postData.image instanceof File) {
            const fd = new FormData();
            fd.append('content', postData.content);
            fd.append('image', postData.image);
            if (postData.tags) fd.append('tags', JSON.stringify(postData.tags));
            const data = await post('/posts', fd, true);
            return normalisePost(data.post);
        }
        const data = await post('/posts', { content: postData.content, tags: postData.tags });
        return normalisePost(data.post);
    },

    likePost: async (postId) => {
        const data = await post(`/posts/${postId}/like`);
        return normalisePost(data.post);
    },

    addComment: async (postId, content) => {
        const data = await post(`/posts/${postId}/comments`, { content });
        return normalisePost(data.post);
    },

    deleteComment: async (postId, commentId) => {
        const data = await del(`/posts/${postId}/comments/${commentId}`);
        return normalisePost(data.post);
    },

    deletePost: async (postId) => {
        return await del(`/posts/${postId}`);
    },

    // ── Users ─────────────────────────────────────────────────────────────────
    getUser: async (id) => {
        const data = await get(`/users/${id}`);
        return normaliseUser(data.user);
    },

    getUserByUsername: async (username) => {
        const data = await get(`/users/username/${username}`);
        return normaliseUser(data.user);
    },

    getUserPosts: async (userId) => {
        const data = await get(`/users/${userId}/posts`);
        return (data.posts || []).map(normalisePost);
    },

    getSuggestions: async () => {
        const data = await get('/users/suggestions');
        return (data.users || []).map(normaliseUser);
    },

    searchUsers: async (query) => {
        const data = await get(`/users?search=${encodeURIComponent(query)}`);
        return (data.users || []).map(normaliseUser);
    },

    updateProfile: async (userId, updates) => {
        // If updates contains avatar (File), use FormData
        if (updates.avatar instanceof File) {
            const fd = new FormData();
            Object.entries(updates).forEach(([k, v]) => {
                if (k !== 'avatar') fd.append(k, v);
            });
            fd.append('avatar', updates.avatar);
            const data = await put('/users/profile', fd);
            return normaliseUser(data.user);
        }
        const data = await put('/users/profile', updates);
        return normaliseUser(data.user);
    },

    followUser: async (userId) => {
        return await post(`/users/${userId}/follow`);
    },

    // ── Messages ──────────────────────────────────────────────────────────────
    getConversations: async () => {
        const data = await get('/messages');
        return data.conversations || [];
    },

    startConversation: async (recipientId) => {
        const data = await post('/messages/start', { recipientId });
        return data.conversation;
    },

    sendMessage: async (conversationId, text) => {
        const data = await post(`/messages/${conversationId}`, { text });
        return data;
    },

    // ── Notifications ─────────────────────────────────────────────────────────
    getNotifications: async () => {
        const data = await get('/notifications');
        return { notifications: data.notifications || [], unreadCount: data.unreadCount || 0 };
    },

    markNotificationRead: async (id) => {
        return await put(`/notifications/${id}/read`);
    },

    markAllNotificationsRead: async () => {
        return await put('/notifications/read-all');
    },

    deleteNotification: async (id) => {
        return await del(`/notifications/${id}`);
    },

    // ── Admin ─────────────────────────────────────────────────────────────────
    getAdminStats: async () => {
        const data = await get('/admin/stats');
        return data;
    },

    adminGetUsers: async (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        const data = await get(`/admin/users?${qs}`);
        return data;
    },

    adminVerifyUser: async (userId, verified) => {
        return await put(`/admin/users/${userId}/verify`, { verified });
    },

    adminDeletePost: async (postId) => {
        return await del(`/admin/posts/${postId}`);
    },

    // ── Statuses (kept local — no backend endpoint needed) ───────────────────
    getStatuses: async () => {
        try {
            const raw = localStorage.getItem('statuses');
            if (!raw) return [];
            const all = JSON.parse(raw);
            // Only keep statuses whose userId is a valid MongoDB ObjectId (24-char hex).
            // Old mock data used plain numbers like '2', '3' which break the backend.
            const isObjectId = (id) => /^[a-f\d]{24}$/i.test(id);
            const valid = all.filter(s => isObjectId(s.userId));
            // If we found stale mock entries, persist the cleaned list.
            if (valid.length !== all.length) {
                localStorage.setItem('statuses', JSON.stringify(valid));
            }
            return valid;
        } catch { return []; }
    },

    addStatus: async (userId, item) => {
        const statuses = JSON.parse(localStorage.getItem('statuses') || '[]');
        const newItem = { ...item, id: 'si-' + Date.now(), createdAt: new Date().toISOString() };
        const idx = statuses.findIndex(s => s.userId === userId);
        if (idx !== -1) {
            statuses[idx].items.unshift(newItem);
            statuses[idx].updatedAt = new Date().toISOString();
        } else {
            statuses.unshift({ id: 'status-' + Date.now(), userId, items: [newItem], viewedBy: [], updatedAt: new Date().toISOString() });
        }
        localStorage.setItem('statuses', JSON.stringify(statuses));
        return statuses.find(s => s.userId === userId);
    },

    markStatusViewed: async (statusId, userId) => {
        const statuses = JSON.parse(localStorage.getItem('statuses') || '[]');
        const s = statuses.find(s => s.id === statusId);
        if (s && !s.viewedBy.includes(userId)) {
            s.viewedBy.push(userId);
            localStorage.setItem('statuses', JSON.stringify(statuses));
        }
    },
};
