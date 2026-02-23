import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '../ui';
import { useDebounce } from '../../hooks/useDebounce';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';

/**
 * SearchBar — live-search input with debounced user results dropdown.
 */
export function SearchBar({ placeholder = 'Search…', className = '' }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const debouncedQuery = useDebounce(query, 350);
    const navigate = useNavigate();

    React.useEffect(() => {
        if (!debouncedQuery.trim()) { setResults([]); setOpen(false); return; }
        setLoading(true);
        // Search users from localStorage via api
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const q = debouncedQuery.toLowerCase();
        const matches = users.filter(u =>
            u.name?.toLowerCase().includes(q) || u.username?.toLowerCase().includes(q)
        ).slice(0, 6);
        setResults(matches);
        setOpen(true);
        setLoading(false);
    }, [debouncedQuery]);

    const clear = () => { setQuery(''); setResults([]); setOpen(false); };
    const handlePick = (user) => {
        clear();
        navigate(`/profile/${user.id}`);
    };

    return (
        <div className={`relative ${className}`}>
            <div className="relative flex items-center">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={16} />
                <Input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={placeholder}
                    className="pl-9 pr-8 rounded-xl bg-secondary-100 dark:bg-secondary-900 border-none h-10 text-sm"
                    onFocus={() => results.length && setOpen(true)}
                    onBlur={() => setTimeout(() => setOpen(false), 150)}
                />
                {query && (
                    <button onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-700">
                        <X size={14} />
                    </button>
                )}
            </div>

            <AnimatePresence>
                {open && results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-secondary-900 rounded-2xl shadow-2xl border border-secondary-100 dark:border-secondary-800 overflow-hidden z-50"
                    >
                        {results.map(user => (
                            <button
                                key={user.id}
                                onMouseDown={() => handlePick(user)}
                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors text-left"
                            >
                                <img src={user.avatar} className="w-9 h-9 rounded-xl object-cover" alt="" />
                                <div>
                                    <p className="text-sm font-bold">{user.name}</p>
                                    <p className="text-xs text-secondary-400">@{user.username}</p>
                                </div>
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
