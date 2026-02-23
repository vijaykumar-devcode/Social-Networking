import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setNotifications, markAsRead, markAllAsRead } from '../store/slices/notificationSlice';
import { api } from '../utils/api';
import { Heart, MessageSquare, UserPlus, Zap, Trash2, CheckCircle, BellOff } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const notificationIcons = {
    like: { icon: Heart, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/20' },
    comment: { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/20' },
    follow: { icon: UserPlus, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950/20' },
    system: { icon: Zap, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/20' },
};

export default function Notifications() {
    const dispatch = useDispatch();
    const { notifications, unreadCount } = useSelector(state => state.notifications);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await api.getNotifications();
                dispatch(setNotifications(data.notifications));
            } catch (err) {
                console.error('Failed to load notifications', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [dispatch]);

    const handleMarkAllRead = async () => {
        dispatch(markAllAsRead());
        try { await api.markAllNotificationsRead(); } catch { }
    };

    const filteredNotifications = filter === 'all'
        ? notifications
        : notifications.filter(n => !n.read);

    return (
        <div className="max-w-2xl mx-auto py-4 md:py-8 px-3 md:px-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-black text-secondary-900 dark:text-white uppercase tracking-tight">Notifications</h1>
                    <p className="text-sm text-secondary-500 font-medium">You have {unreadCount} unread alerts</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs font-bold uppercase tracking-wider"
                        onClick={handleMarkAllRead}
                        disabled={unreadCount === 0}
                    >
                        Mark all read
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-secondary-100 dark:border-secondary-800 pb-2">
                {['all', 'unread'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`text-sm font-bold uppercase tracking-widest px-4 py-2 relative transition-colors
              ${filter === tab ? 'text-primary-600' : 'text-secondary-400 hover:text-secondary-600'}
            `}
                    >
                        {tab}
                        {filter === tab && (
                            <motion.div layoutId="notif-tab" className="absolute bottom-[-2px] left-0 right-0 h-1 bg-primary-500 rounded-full" />
                        )}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="h-20 bg-secondary-100 dark:bg-secondary-900 rounded-xl animate-pulse" />
                    ))
                ) : filteredNotifications.length > 0 ? (
                    <AnimatePresence>
                        {filteredNotifications.map((notification) => (
                            <NotificationItem
                                key={notification._id || notification.id}
                                notification={notification}
                                dispatch={dispatch}
                            />
                        ))}
                    </AnimatePresence>
                ) : (
                    <div className="text-center py-20 bg-white dark:bg-secondary-900 rounded-2xl border-2 border-dashed border-secondary-200 dark:border-secondary-800">
                        <div className="w-16 h-16 bg-secondary-50 dark:bg-secondary-800 rounded-full flex items-center justify-center mx-auto mb-4 text-secondary-400">
                            {filter === 'unread' ? <BellOff size={32} /> : <CheckCircle size={32} />}
                        </div>
                        <p className="text-secondary-500 font-medium">
                            {filter === 'unread' ? 'No unread notifications!' : "You're all caught up!"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

function NotificationItem({ notification, dispatch }) {
    const config = notificationIcons[notification.type] || notificationIcons.system;
    const Icon = config.icon;
    const id = notification._id || notification.id;

    const handleRead = async () => {
        dispatch(markAsRead(id));
        try { await api.markNotificationRead(id); } catch { }
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        // Optimistically remove from redux
        dispatch({ type: 'notifications/deleteOne', payload: id });
        try { await api.deleteNotification(id); } catch { }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            layout
        >
            <Card
                className={`p-4 transition-all border-none shadow-sm hover:shadow-md cursor-pointer relative overflow-hidden group
          ${notification.read ? 'bg-white dark:bg-secondary-900' : 'bg-primary-50/50 dark:bg-primary-950/20 ring-1 ring-primary-500/20'}
        `}
                onClick={handleRead}
            >
                {!notification.read && (
                    <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none overflow-hidden">
                        <div className="absolute top-0 right-0 w-[40px] h-[40px] bg-primary-500 rotate-45 translate-x-1/2 -translate-y-1/2"></div>
                    </div>
                )}

                <div className="flex gap-4 items-start">
                    <div className={`w-12 h-12 shrink-0 rounded-2xl ${config.bg} flex items-center justify-center ${config.color} shadow-inner`}>
                        <Icon size={24} />
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                                <p className="text-sm font-semibold text-secondary-900 dark:text-white leading-tight">
                                    {notification.content}
                                </p>
                                <p className="text-xs text-secondary-500 font-medium">
                                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                </p>
                            </div>
                            <button
                                onClick={handleDelete}
                                className="text-secondary-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                                title="Delete notification"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>

                        {notification.postSnippet && (
                            <div className="mt-3 p-3 bg-secondary-50 dark:bg-secondary-800/50 rounded-xl border border-secondary-100 dark:border-secondary-800">
                                <p className="text-xs text-secondary-600 dark:text-secondary-400 italic line-clamp-2">"{notification.postSnippet}"</p>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}
