import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addNotification } from '../store/slices/notificationSlice';
import { addMessage } from '../store/slices/messagesSlice';
import { toast } from 'react-hot-toast';

export const useRealTimeSimulation = () => {
    const dispatch = useDispatch();
    const { isAuthenticated, user } = useSelector(state => state.auth);

    useEffect(() => {
        if (!isAuthenticated || !user) return;

        // Simulate random notifications
        const notificationInterval = setInterval(() => {
            if (Math.random() > 0.8) {
                const types = ['like', 'comment', 'follow'];
                const type = types[Math.floor(Math.random() * types.length)];
                const names = ['Sarah Wilson', 'Mike Ross', 'Emily Blunt', 'David Gandy'];
                const name = names[Math.floor(Math.random() * names.length)];

                const content = {
                    like: `${name} liked your post`,
                    comment: `${name} commented: "Amazing work! 👏"`,
                    follow: `${name} started following you`,
                }[type];

                const newNotification = {
                    id: Date.now().toString(),
                    type,
                    content,
                    createdAt: new Date().toISOString(),
                    read: false,
                    postSnippet: type !== 'follow' ? "Just launched my new portfolio built with React 19! 🚀..." : null
                };

                dispatch(addNotification(newNotification));
                toast.success(content, {
                    icon: '🔔',
                    duration: 4000,
                });
            }
        }, 15000); // Every 15 seconds try to simulate

        // Simulate incoming messages occasionally
        const messageInterval = setInterval(() => {
            if (Math.random() > 0.9) {
                const text = "Hey! Did you see the latest update on the project? It looks great!";
                const senderId = '2'; // Mock Jane Smith

                const newMessage = {
                    id: Date.now().toString(),
                    text,
                    senderId,
                    createdAt: new Date().toISOString(),
                };

                dispatch(addMessage({ conversationId: 'conv-1', message: newMessage }));
                toast.success('New message from Jane Smith', {
                    icon: '💬',
                });
            }
        }, 25000);

        return () => {
            clearInterval(notificationInterval);
            clearInterval(messageInterval);
        };
    }, [isAuthenticated, user, dispatch]);
};
