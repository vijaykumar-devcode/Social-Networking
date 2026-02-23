import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    notifications: [],
    unreadCount: 0,
};

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        setNotifications: (state, action) => {
            state.notifications = action.payload;
            state.unreadCount = action.payload.filter(n => !n.read).length;
        },
        addNotification: (state, action) => {
            state.notifications.unshift(action.payload);
            if (!action.payload.read) state.unreadCount += 1;
        },
        markAsRead: (state, action) => {
            const id = action.payload;
            const n = state.notifications.find(n => (n._id || n.id) === id);
            if (n && !n.read) {
                n.read = true;
                state.unreadCount = Math.max(0, state.unreadCount - 1);
            }
        },
        markAllAsRead: (state) => {
            state.notifications.forEach(n => n.read = true);
            state.unreadCount = 0;
        },
        deleteOne: (state, action) => {
            const id = action.payload;
            const n = state.notifications.find(n => (n._id || n.id) === id);
            if (n && !n.read) state.unreadCount = Math.max(0, state.unreadCount - 1);
            state.notifications = state.notifications.filter(n => (n._id || n.id) !== id);
        },
    },
});

export const { setNotifications, addNotification, markAsRead, markAllAsRead, deleteOne } = notificationSlice.actions;
export default notificationSlice.reducer;
