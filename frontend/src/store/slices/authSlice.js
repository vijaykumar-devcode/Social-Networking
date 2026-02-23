import { createSlice } from '@reduxjs/toolkit';
import { normaliseUser } from '../../utils/api';

// Try to restore a cached user + token from localStorage
const storedToken = localStorage.getItem('token');
let storedUser = null;
try {
    const raw = localStorage.getItem('user');
    if (raw) {
        const parsed = JSON.parse(raw);
        // Accept users that have either _id or id
        if (parsed && typeof parsed === 'object' && (parsed._id || parsed.id)) {
            storedUser = normaliseUser(parsed);
        } else {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        }
    }
} catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
}

const initialState = {
    user: storedUser,
    token: storedToken || null,
    isAuthenticated: !!(storedToken && storedUser),
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            const user = normaliseUser(action.payload.user);
            state.loading = false;
            state.user = user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('token', action.payload.token);
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        },
        updateUser: (state, action) => {
            const updated = normaliseUser({ ...state.user, ...action.payload });
            state.user = updated;
            localStorage.setItem('user', JSON.stringify(updated));
        },
        // Called after a real API call to follow/unfollow; just updates local state
        toggleFollow: (state, action) => {
            if (!state.user) return;
            const targetId = action.payload;
            const following = state.user.following || [];
            if (following.includes(targetId)) {
                state.user.following = following.filter(id => id !== targetId);
            } else {
                state.user.following = [...following, targetId];
            }
            localStorage.setItem('user', JSON.stringify(state.user));
        },
    },
});

export const { loginStart, loginSuccess, loginFailure, logout, updateUser, toggleFollow } = authSlice.actions;
export default authSlice.reducer;
