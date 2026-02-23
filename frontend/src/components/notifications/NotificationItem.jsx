import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageSquare, UserPlus, Zap, CheckCircle, Trash2 } from 'lucide-react';
import { markAsRead } from '../../store/slices/notificationSlice';
import { formatDistanceToNow } from 'date-fns';

const iconMap = {
    like: { icon: Heart, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/20' },
    comment: { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/20' },
    follow: { icon: UserPlus, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950/20' },
    system: { icon: Zap, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/20' },
};

/**
 * NotificationBadge — shows unread count on any trigger element.
 */
export function NotificationBadge({ count, className = '' }) {
    if (!count) return null;
    return (
        <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1 ring-2 ring-white dark:ring-secondary-950 ${className}`}
        >
            {count > 9 ? '9+' : count}
        </motion.span>
    );
}

/**
 * NotificationItem — a single row notification card.
 */
export function NotificationItem({ notification, onDelete }) {
    const dispatch = useDispatch();
    const config = iconMap[notification.type] || iconMap.system;
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            layout
        >
            <div
                className={`flex gap-4 items-start p-4 rounded-2xl transition-all cursor-pointer group relative
                    ${notification.read
                        ? 'bg-white dark:bg-secondary-900'
                        : 'bg-primary-50/50 dark:bg-primary-950/20 ring-1 ring-primary-500/20'
                    }`}
                onClick={() => dispatch(markAsRead(notification.id))}
            >
                <div className={`w-10 h-10 shrink-0 rounded-xl ${config.bg} flex items-center justify-center ${config.color}`}>
                    <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-secondary-900 dark:text-white leading-snug">
                        {notification.content}
                    </p>
                    <p className="text-xs text-secondary-400 mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </p>
                </div>
                {onDelete && (
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
                        className="text-secondary-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1 rounded-lg"
                    >
                        <Trash2 size={14} />
                    </button>
                )}
                {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0 mt-1.5" />
                )}
            </div>
        </motion.div>
    );
}

/**
 * NotificationList — renders a list with AnimatePresence.
 */
export function NotificationList({ notifications, onDelete }) {
    if (notifications.length === 0) {
        return (
            <div className="text-center py-12 text-secondary-400">
                <CheckCircle size={32} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm font-semibold">You're all caught up!</p>
            </div>
        );
    }
    return (
        <AnimatePresence>
            {notifications.map(n => (
                <NotificationItem key={n.id} notification={n} onDelete={onDelete} />
            ))}
        </AnimatePresence>
    );
}
