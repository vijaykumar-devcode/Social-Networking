import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Home, Compass, PlusSquare, Bell, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottomNav() {
    const { user } = useSelector(state => state.auth);
    const { unreadCount } = useSelector(state => state.notifications);
    const navigate = useNavigate();

    const handleCreatePost = () => {
        navigate('/');
        setTimeout(() => {
            const textarea = document.querySelector('textarea');
            if (textarea) {
                textarea.focus();
                textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 300);
    };

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
            {/* Glass blur backdrop */}
            <div className="absolute inset-0 bg-white/85 dark:bg-secondary-950/90 backdrop-blur-xl border-t border-secondary-200/80 dark:border-secondary-800/80" />

            <div className="relative flex items-center justify-around px-2 safe-bottom" style={{ height: '60px' }}>

                {/* Feed */}
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center gap-0.5 min-w-[48px] relative transition-all duration-200
                        ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400 dark:text-secondary-500'}`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <motion.div whileTap={{ scale: 0.82 }} className="relative flex items-center justify-center w-7 h-7">
                                <Home
                                    size={22}
                                    strokeWidth={isActive ? 2.5 : 1.8}
                                    fill={isActive ? 'currentColor' : 'none'}
                                />
                            </motion.div>
                            <span className={`text-[9px] font-bold leading-none ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'}`}>
                                Feed
                            </span>
                            {isActive && (
                                <span className="absolute -top-px left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary-500 rounded-full" />
                            )}
                        </>
                    )}
                </NavLink>

                {/* Explore */}
                <NavLink
                    to="/explore"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center gap-0.5 min-w-[48px] relative transition-all duration-200
                        ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400 dark:text-secondary-500'}`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <motion.div whileTap={{ scale: 0.82 }} className="flex items-center justify-center w-7 h-7">
                                <Compass
                                    size={22}
                                    strokeWidth={isActive ? 2.5 : 1.8}
                                    fill={isActive ? 'currentColor' : 'none'}
                                />
                            </motion.div>
                            <span className={`text-[9px] font-bold leading-none ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'}`}>
                                Explore
                            </span>
                            {isActive && (
                                <span className="absolute -top-px left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary-500 rounded-full" />
                            )}
                        </>
                    )}
                </NavLink>

                {/* Create Post — center CTA */}
                <button
                    onClick={handleCreatePost}
                    aria-label="Create Post"
                    className="flex flex-col items-center justify-center gap-0.5 relative"
                >
                    <motion.div
                        whileTap={{ scale: 0.88 }}
                        className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30"
                    >
                        <PlusSquare size={22} className="text-white" strokeWidth={2} />
                    </motion.div>
                </button>

                {/* Notifications with badge */}
                <NavLink
                    to="/notifications"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center gap-0.5 min-w-[48px] relative transition-all duration-200
                        ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400 dark:text-secondary-500'}`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <motion.div whileTap={{ scale: 0.82 }} className="relative flex items-center justify-center w-7 h-7">
                                <Bell
                                    size={22}
                                    strokeWidth={isActive ? 2.5 : 1.8}
                                    fill={isActive ? 'currentColor' : 'none'}
                                />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center px-0.5 ring-2 ring-white dark:ring-secondary-950 leading-none">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </motion.div>
                            <span className={`text-[9px] font-bold leading-none ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'}`}>
                                Alerts
                            </span>
                            {isActive && (
                                <span className="absolute -top-px left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary-500 rounded-full" />
                            )}
                        </>
                    )}
                </NavLink>

                {/* Profile */}
                <NavLink
                    to={`/profile/${user?.id}`}
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center gap-0.5 min-w-[48px] relative transition-all duration-200
                        ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400 dark:text-secondary-500'}`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <motion.div whileTap={{ scale: 0.82 }} className="relative flex items-center justify-center">
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.name || 'Profile'}
                                        className={`w-7 h-7 rounded-full object-cover transition-all duration-200
                                            ${isActive
                                                ? 'ring-2 ring-primary-500 ring-offset-1 ring-offset-white dark:ring-offset-secondary-950'
                                                : 'ring-1 ring-secondary-200 dark:ring-secondary-700'
                                            }`}
                                    />
                                ) : (
                                    <UserCircle size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                                )}
                            </motion.div>
                            <span className={`text-[9px] font-bold leading-none ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'}`}>
                                Profile
                            </span>
                            {isActive && (
                                <span className="absolute -top-px left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary-500 rounded-full" />
                            )}
                        </>
                    )}
                </NavLink>

            </div>
        </nav>
    );
}
