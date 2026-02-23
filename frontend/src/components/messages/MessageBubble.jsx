import React, { useState } from 'react';
import { Search, MoreVertical, Phone, Video, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../ui';

/**
 * ConversationHeader — displayed at the top of an active chat.
 */
export function ConversationHeader({ conversation, currentUserId, onClose }) {
    const otherParticipant = conversation?.otherUser;

    return (
        <div className="flex items-center gap-4 px-5 py-4 border-b border-secondary-100 dark:border-secondary-800 bg-white/80 dark:bg-secondary-900/80 backdrop-blur-xl">
            <div className="relative">
                <img
                    src={otherParticipant?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=user`}
                    alt={otherParticipant?.name || 'User'}
                    className="w-10 h-10 rounded-xl object-cover"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-secondary-900" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{otherParticipant?.name || 'User'}</p>
                <p className="text-xs text-green-500 font-medium">Active now</p>
            </div>
            <div className="flex items-center gap-1">
                <button className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded-xl transition-all">
                    <Phone size={18} />
                </button>
                <button className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded-xl transition-all">
                    <Video size={18} />
                </button>
                <button className="p-2 text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all">
                    <Info size={18} />
                </button>
                {onClose && (
                    <button onClick={onClose} className="p-2 text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all md:hidden">
                        <X size={18} />
                    </button>
                )}
            </div>
        </div>
    );
}

/**
 * MessageBubble — individual chat message with tail.
 */
export function MessageBubble({ message, isOwn, senderAvatar }) {
    return (
        <div className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
            {!isOwn && (
                <img src={senderAvatar} alt="" className="w-7 h-7 rounded-full object-cover mb-1 shrink-0" />
            )}
            <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm
                    ${isOwn
                        ? 'bg-primary-600 text-white rounded-br-md'
                        : 'bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white rounded-bl-md border border-secondary-100 dark:border-secondary-700'
                    }`}
            >
                {message.text}
            </div>
        </div>
    );
}

/**
 * TypingIndicator — animated dots shown when the other user is typing.
 */
export function TypingIndicator({ avatar }) {
    return (
        <div className="flex items-end gap-2">
            <img src={avatar} alt="" className="w-7 h-7 rounded-full object-cover mb-1 shrink-0" />
            <div className="bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm flex gap-1 items-center">
                {[0, 1, 2].map(i => (
                    <motion.div
                        key={i}
                        className="w-1.5 h-1.5 bg-secondary-400 rounded-full"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                ))}
            </div>
        </div>
    );
}
