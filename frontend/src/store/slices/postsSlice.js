import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    posts: [],
    loading: false,
    error: null,
};

const postsSlice = createSlice({
    name: 'posts',
    initialState,
    reducers: {
        setPosts: (state, action) => {
            state.posts = action.payload;
        },
        addPost: (state, action) => {
            state.posts.unshift(action.payload);
        },
        updatePost: (state, action) => {
            const index = state.posts.findIndex(post => post.id === action.payload.id);
            if (index !== -1) {
                state.posts[index] = action.payload;
            }
        },
        deletePost: (state, action) => {
            state.posts = state.posts.filter(post => post.id !== action.payload);
        },
        likePost: (state, action) => {
            const { postId, userId } = action.payload;
            const post = state.posts.find(p => p.id === postId);
            if (post) {
                if (post.likes.includes(userId)) {
                    post.likes = post.likes.filter(id => id !== userId);
                } else {
                    post.likes.push(userId);
                }
            }
        },
        addComment: (state, action) => {
            const { postId, comment } = action.payload;
            const post = state.posts.find(p => p.id === postId);
            if (post) {
                post.comments.push(comment);
            }
        },
    },
});

export const { setPosts, addPost, updatePost, deletePost, likePost, addComment } = postsSlice.actions;
export default postsSlice.reducer;
