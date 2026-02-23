import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    statuses: [], // array of { id, userId, items: [{id, type, content, bg, emoji, createdAt}], viewedBy: [] }
};

const statusSlice = createSlice({
    name: 'status',
    initialState,
    reducers: {
        setStatuses: (state, action) => {
            state.statuses = action.payload;
        },
        addStatus: (state, action) => {
            const existing = state.statuses.find(s => s.userId === action.payload.userId);
            if (existing) {
                existing.items.unshift(action.payload.item);
                existing.updatedAt = new Date().toISOString();
            } else {
                state.statuses.unshift({
                    id: 'status-' + Date.now(),
                    userId: action.payload.userId,
                    items: [action.payload.item],
                    viewedBy: [],
                    updatedAt: new Date().toISOString(),
                });
            }
        },
        markStatusViewed: (state, action) => {
            const { statusId, userId } = action.payload;
            const status = state.statuses.find(s => s.id === statusId);
            if (status && !status.viewedBy.includes(userId)) {
                status.viewedBy.push(userId);
            }
        },
    },
});

export const { setStatuses, addStatus, markStatusViewed } = statusSlice.actions;
export default statusSlice.reducer;
