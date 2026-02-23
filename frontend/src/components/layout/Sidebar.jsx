import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
    Home,
    Bell,
    Mail,
    User,
    LogOut,
    Compass,
    ShieldCheck,
    Settings,
    Sun,
    Moon
} from 'lucide-react';
import { logout } from '../../store/slices/authSlice';
import { Button, Logo } from '../ui';
import { motion, AnimatePresence } from 'framer-motion';

const SidebarItem = ({ to, icon: Icon, label, badge, onClick }) => (
    <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) => `
      flex items-center gap-4 px-5 py-3.5 rounded-xl transition-all duration-300 group
      ${isActive
                ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/20 translate-x-1'
                : 'text-secondary-600 hover:bg-secondary-50 dark:text-secondary-400 dark:hover:bg-secondary-900 hover:translate-x-1'
            }
    `}
    >
        <div className="relative">
            <Icon size={22} className="group-hover:scale-110 transition-transform" />
            {badge > 0 && (
                <span className="absolute -top-2 -right-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-600 text-[9px] font-black text-white ring-2 ring-white dark:ring-secondary-950">
                    {badge}
                </span>
            )}
        </div>
        <span className="font-bold tracking-tight uppercase text-xs">{label}</span>
    </NavLink>
);

export default function Sidebar({ isMobile, onAction }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { unreadCount } = useSelector((state) => state.notifications);
    const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));

    const toggleDarkMode = () => {
        const isDark = document.documentElement.classList.toggle('dark');
        setIsDarkMode(isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const menuItems = [
        { to: '/', icon: Home, label: 'Feed' },
        { to: '/explore', icon: Compass, label: 'Explore' },
        { to: '/notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
        { to: '/messages', icon: Mail, label: 'Messages' },
        { to: `/profile/${user?.id}`, icon: User, label: 'Profile' },
        { to: '/settings', icon: Settings, label: 'Settings' },
    ];

    if (user?.role === 'Admin' || user?.role === 'Moderator') {
        menuItems.push({ to: '/admin', icon: ShieldCheck, label: 'Admin Panel' });
    }

    return (
        <aside className={`${isMobile ? 'h-full w-full' : 'fixed left-0 top-0 h-screen w-64 border-r border-secondary-200 bg-white p-4 dark:border-secondary-800 dark:bg-secondary-950 hidden lg:flex flex-col'}`}>
            {!isMobile && (
                <div className="mb-8 px-2">
                    <Logo size={40} textSize="text-xl" />
                </div>
            )}

            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => (
                    <SidebarItem key={item.to} {...item} onClick={onAction} />
                ))}
            </nav>

            <div className="mt-auto space-y-4 pt-4 border-t border-secondary-100 dark:border-secondary-800">
                <button
                    onClick={toggleDarkMode}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-secondary-600 hover:bg-secondary-100 dark:text-secondary-400 dark:hover:bg-secondary-800 transition-all font-semibold"
                >
                    <div className="flex items-center gap-4">
                        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                        <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${isDarkMode ? 'bg-primary-600' : 'bg-secondary-300'}`}>
                        <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} />
                    </div>
                </button>

                <div className="group relative">
                    <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-all cursor-pointer">
                        <img src={user?.avatar} alt={user?.name} className="w-10 h-10 rounded-xl object-cover ring-2 ring-primary-500/20" />
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm truncate">{user?.name}</p>
                            <p className="text-xs text-muted truncate">@{user?.username}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                            title="Logout"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
