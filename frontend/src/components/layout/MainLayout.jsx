import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { Menu, Search, TrendingUp, Users, X } from 'lucide-react';
import { Button, Input, Logo } from '../ui';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFollow } from '../../store/slices/authSlice';
import { toast } from 'react-hot-toast';
import { api } from '../../utils/api';
import { useNavigate } from 'react-router-dom';

export default function MainLayout({ children }) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showAllSuggestions, setShowAllSuggestions] = useState(false);
    const { user } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Load suggestions from the single source of truth (localStorage via api)
    useEffect(() => {
        if (user?.id) {
            api.getSuggestions(user.id).then(setSuggestions);
        }
    }, [user?.id]);

    const handleFollow = (userId, name) => {
        dispatch(toggleFollow(userId));
        const isFollowing = user?.following?.includes(userId);
        toast.success(isFollowing ? `Unfollowed ${name}` : `Following ${name}`);
    };

    const displayedSuggestions = showAllSuggestions ? suggestions : suggestions.slice(0, 3);

    return (
        <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 text-secondary-900 dark:text-secondary-100 flex">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <div className="fixed inset-0 z-[100] lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="absolute inset-0 bg-secondary-950/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="absolute left-0 top-0 bottom-0 w-[280px] bg-white dark:bg-secondary-950 shadow-2xl flex flex-col"
                        >
                            <div className="p-4 border-b border-secondary-100 dark:border-secondary-800 flex items-center justify-between">
                                <div className="px-1">
                                    <Logo size={32} textSize="text-base" />
                                </div>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2">
                                <Sidebar isMobile onAction={() => setIsMobileMenuOpen(false)} />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <Sidebar />
            </div>

            {/* Mobile Header */}
            <header className="fixed top-0 left-0 right-0 h-14 border-b border-secondary-200/80 bg-white/90 backdrop-blur-xl px-4 flex items-center justify-between lg:hidden z-50 dark:border-secondary-800/80 dark:bg-secondary-950/90">
                <div className="flex items-center gap-2.5">
                    <Logo size={32} showText={true} textSize="text-base" />
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => navigate('/messages')}
                        className="p-2.5 text-secondary-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-all relative"
                        aria-label="Messages"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        </svg>
                    </button>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2.5 text-secondary-500 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl transition-all"
                        aria-label="More options"
                    >
                        <Menu size={22} />
                    </button>
                </div>
            </header>


            <div className="flex-1 flex flex-col lg:pl-64 xl:pr-80 min-w-0">
                <main className="pt-14 lg:pt-0 min-h-screen pb-20 lg:pb-0">
                    <div className="max-w-6xl mx-auto py-4 lg:py-8 px-3 md:px-4">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            {children}
                        </motion.div>
                    </div>
                </main>
            </div>

            {/* Mobile Bottom Navigation Bar */}
            <BottomNav />

            {/* Right Sidebar (Desktop) */}
            <aside className="fixed right-0 top-0 h-screen w-80 border-l border-secondary-200 bg-white p-6 dark:border-secondary-800 dark:bg-secondary-950 hidden xl:flex flex-col overflow-y-auto">
                <div className="relative mb-8 group">
                    <div className="absolute inset-0 bg-primary-500/5 blur-lg group-focus-within:bg-primary-500/10 transition-all rounded-full pointer-events-none" />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                    <Input
                        placeholder="Search SocialHub..."
                        className="rounded-full pl-11 h-10 bg-secondary-100 dark:bg-secondary-900 border-none focus-visible:ring-2 focus-visible:ring-primary-500/30 transition-all font-normal text-sm relative z-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="space-y-8">
                    <div className="bg-secondary-50 dark:bg-secondary-900/50 rounded-2xl p-5 border border-secondary-100 dark:border-secondary-800">
                        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted uppercase tracking-wider">
                            <TrendingUp size={16} />
                            Trending
                        </h3>
                        <div className="space-y-4">
                            {[
                                { tag: '#React19', count: '125k' },
                                { tag: '#ViteJS', count: '89k' },
                                { tag: '#Tailwind4', count: '56k' },
                                { tag: '#WebDesign', count: '42k' }
                            ].map(item => (
                                <div key={item.tag} className="group cursor-pointer hover:bg-secondary-100 dark:hover:bg-secondary-800 -mx-2 px-2 py-1.5 rounded-lg transition-colors overflow-hidden">
                                    <p className="text-sm font-semibold truncate group-hover:text-primary-600 transition-colors">{item.tag}</p>
                                    <p className="text-[11px] text-muted">{item.count} snippets</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-secondary-50 dark:bg-secondary-900/50 rounded-2xl p-5 border border-secondary-100 dark:border-secondary-800">
                        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted uppercase tracking-wider">
                            <Users size={16} />
                            Who to follow
                        </h3>
                        <div className="space-y-5">
                            {displayedSuggestions.map(s => (
                                <div key={s.id} className="flex items-center justify-between gap-2">
                                    <div
                                        className="flex items-center gap-3 min-w-0 cursor-pointer"
                                        onClick={() => navigate(`/profile/${s.id}`)}
                                    >
                                        <img src={s.avatar} className="w-10 h-10 rounded-xl object-cover ring-2 ring-primary-500/10" alt="" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold truncate">{s.name}</p>
                                            <p className="text-xs text-secondary-500 truncate">@{s.username}</p>
                                        </div>
                                    </div>
                                    <Button
                                        variant={user?.following?.includes(s.id) ? "outline" : "primary"}
                                        size="sm"
                                        className="rounded-xl px-4 h-8 text-xs whitespace-nowrap"
                                        onClick={() => handleFollow(s.id, s.name)}
                                    >
                                        {user?.following?.includes(s.id) ? 'Following' : 'Follow'}
                                    </Button>
                                </div>
                            ))}
                        </div>
                        {suggestions.length > 3 && (
                            <button
                                onClick={() => setShowAllSuggestions(!showAllSuggestions)}
                                className="w-full text-sm font-bold text-primary-600 mt-6 hover:underline"
                            >
                                {showAllSuggestions ? 'Show less' : `Show ${suggestions.length - 3} more`}
                            </button>
                        )}
                    </div>
                </div>
            </aside>
        </div>
    );
}
