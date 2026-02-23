import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Hash, Users, Search } from 'lucide-react';
import { Card } from '../ui';

/**
 * TrendingCard — single trending hashtag display.
 */
export function TrendingCard({ tag, count, growth, category, onClick }) {
    return (
        <Card
            className="p-5 border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-sm hover:shadow-lg rounded-2xl group hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            onClick={onClick}
        >
            <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] font-bold text-primary-600 bg-primary-100/50 dark:bg-primary-950/50 px-3 py-1 rounded-lg uppercase tracking-widest">
                    {category}
                </span>
                {growth && (
                    <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                        <TrendingUp size={12} /> {growth}
                    </span>
                )}
            </div>
            <p className="text-lg font-black uppercase group-hover:text-primary-500 transition-colors">{tag}</p>
            <p className="text-[10px] text-secondary-400 font-bold mt-1 uppercase tracking-widest">{count}</p>
        </Card>
    );
}

/**
 * CommunityCard — explore community row card.
 */
export function CommunityCard({ title, members, active, color, onJoin }) {
    const [joined, setJoined] = useState(false);
    const handleJoin = (e) => {
        e.stopPropagation();
        setJoined(j => !j);
        onJoin?.(title, !joined);
    };
    return (
        <Card className="p-5 flex items-center justify-between border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 rounded-2xl shadow-sm hover:shadow-md group hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-all">
            <div className="flex items-center gap-4 min-w-0">
                <div className={`w-14 h-14 rounded-xl flex shrink-0 items-center justify-center text-white text-2xl font-black bg-gradient-to-br ${color} shadow-md`}>
                    {title[0]}
                </div>
                <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{title}</p>
                    <p className="text-[11px] text-secondary-500">{members} members · <span className="text-green-500">{active} active</span></p>
                </div>
            </div>
            <button
                onClick={handleJoin}
                className={`text-xs font-bold px-4 py-2 rounded-xl transition-all shrink-0
                    ${joined
                        ? 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
            >
                {joined ? 'Joined ✓' : 'Join'}
            </button>
        </Card>
    );
}

/**
 * SearchResultsEmpty — shown when explore search has no matches.
 */
export function SearchResultsEmpty({ query }) {
    return (
        <div className="text-center py-12 bg-secondary-50 dark:bg-secondary-900/30 rounded-2xl border-2 border-dashed border-secondary-200 dark:border-secondary-800">
            <Search size={28} className="mx-auto mb-3 text-secondary-300" />
            <p className="text-secondary-400 font-bold text-sm">No results for "<span className="text-primary-500">{query}</span>"</p>
        </div>
    );
}
