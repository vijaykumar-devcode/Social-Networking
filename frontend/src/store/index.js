import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import postsReducer from './slices/postsSlice';
import messagesReducer from './slices/messagesSlice';
import notificationReducer from './slices/notificationSlice';
import statusReducer from './slices/statusSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postsReducer,
    messages: messagesReducer,
    notifications: notificationReducer,
    status: statusReducer,
  },
});
