import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    conversations: [],
    activeConversation: null,
    loading: false,
};

const getId = (obj) => obj?._id?.toString() || obj?.id;

const messagesSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
        setConversations: (state, action) => {
            state.conversations = action.payload;
        },
        setActiveConversation: (state, action) => {
            state.activeConversation = action.payload;
        },
        addMessage: (state, action) => {
            const { conversationId, message } = action.payload;
            // Match on either _id or id
            const conversation = state.conversations.find(c => getId(c) === conversationId);
            if (conversation) {
                if (!Array.isArray(conversation.messages)) conversation.messages = [];
                conversation.messages.push(message);
                conversation.lastMessage = { text: message.text, sender: message.sender, createdAt: message.createdAt };
            }
            if (state.activeConversation && getId(state.activeConversation) === conversationId) {
                if (!Array.isArray(state.activeConversation.messages)) state.activeConversation.messages = [];
                state.activeConversation.messages.push(message);
            }
        },
    },
});

export const { setConversations, setActiveConversation, addMessage } = messagesSlice.actions;
export default messagesSlice.reducer;
