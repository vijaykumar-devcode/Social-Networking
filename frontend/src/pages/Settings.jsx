import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    User,
    Lock,
    Bell,
    Shield,
    Eye,
    Save,
    ChevronRight,
    LogOut,
    Camera,
    CreditCard,
    Globe
} from 'lucide-react';
import { Card, Button, Input } from '../components/ui';
import { updateUser, logout } from '../store/slices/authSlice';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function Settings() {
    const { user } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('profile');

    const [formData, setFormData] = useState({
        name: user?.name || '',
        username: user?.username || '',
        email: user?.email || '',
        bio: user?.bio || '',
    });

    const handleUpdate = (e) => {
        e.preventDefault();
        dispatch(updateUser(formData));
        toast.success('Settings updated successfully!');
    };

    const sections = [
        { id: 'profile', label: 'Edit Profile', icon: User, desc: 'Public identity and bio' },
        { id: 'account', label: 'Security', icon: Lock, desc: 'Password and authentication' },
        { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Manage your alerts' },
        { id: 'privacy', label: 'Privacy', icon: Shield, desc: 'Visibility and data' },
        { id: 'display', label: 'Display', icon: Eye, desc: 'Theme and accessibility' },
    ];

    return (
        <div className="max-w-4xl mx-auto py-4 lg:py-8 px-2">
            <h1 className="text-3xl font-black text-secondary-900 dark:text-white uppercase tracking-tighter mb-8 px-2">Settings</h1>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-72 shrink-0 space-y-2">
                    {sections.map(section => (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all group relative overflow-hidden
                                ${activeSection === section.id
                                    ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/20'
                                    : 'text-secondary-600 hover:bg-secondary-100 dark:text-secondary-400 dark:hover:bg-secondary-800'
                                }
                            `}
                        >
                            <div className={`p-2 rounded-xl scale-95 transition-transform group-hover:scale-100 
                                ${activeSection === section.id ? 'bg-white/20' : 'bg-secondary-100 dark:bg-secondary-900'}
                            `}>
                                <section.icon size={20} />
                            </div>
                            <div className="text-left flex-1 min-w-0">
                                <p className="font-bold text-sm block leading-tight">{section.label}</p>
                                <p className={`text-[10px] truncate ${activeSection === section.id ? 'text-primary-100' : 'text-secondary-500'}`}>
                                    {section.desc}
                                </p>
                            </div>
                            {activeSection === section.id && (
                                <ChevronRight size={16} className="text-white/70" />
                            )}
                        </button>
                    ))}

                    <button
                        onClick={() => { dispatch(logout()); navigate('/login'); }}
                        className="w-full flex items-center gap-4 p-4 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold text-sm transition-all mt-6 border border-transparent hover:border-red-200 dark:hover:border-red-900/50"
                    >
                        <div className="p-2 bg-red-100 dark:bg-red-950/50 rounded-xl">
                            <LogOut size={20} />
                        </div>
                        Sign Out
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeSection}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Card className="p-6 lg:p-8 border-secondary-100 dark:border-secondary-800 shadow-xl dark:bg-secondary-900/50 backdrop-blur-sm min-h-[500px] rounded-xl">
                                {activeSection === 'profile' ? (
                                    <div className="space-y-10">
                                        <div>
                                            <h2 className="text-2xl font-black mb-1 italic uppercase tracking-tight">Public Profile</h2>
                                            <p className="text-sm text-secondary-500 font-medium">Manage how the world sees you on SocialHub.</p>
                                        </div>

                                        <div className="relative group w-fit">
                                            <img src={user?.avatar} className="w-28 h-28 rounded-xl object-cover ring-4 ring-primary-500/20 group-hover:ring-primary-500/40 transition-all" alt="" />
                                            <button className="absolute -bottom-2 -right-2 p-2 bg-primary-600 text-white rounded-lg shadow-lg border-2 border-white dark:border-secondary-900 hover:scale-110 active:scale-95 transition-all">
                                                <Camera size={18} />
                                            </button>
                                        </div>

                                        <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                                            <div className="space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-secondary-500 px-1">Display Name</label>
                                                <Input
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="h-12 rounded-xl bg-secondary-50 dark:bg-secondary-950 border-none ring-1 ring-secondary-200 dark:ring-secondary-800 focus-visible:ring-2 focus-visible:ring-primary-500"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-secondary-500 px-1">Username</label>
                                                <Input
                                                    value={formData.username}
                                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                    className="h-12 rounded-xl bg-secondary-50 dark:bg-secondary-950 border-none ring-1 ring-secondary-200 dark:ring-secondary-800 focus-visible:ring-2 focus-visible:ring-primary-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-secondary-500 px-1">Email Address</label>
                                                <Input
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="h-12 rounded-xl bg-secondary-50 dark:bg-secondary-950 border-none ring-1 ring-secondary-200 dark:ring-secondary-800 focus-visible:ring-2 focus-visible:ring-primary-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-secondary-500 px-1">Bio</label>
                                                <textarea
                                                    className="w-full bg-secondary-50 dark:bg-secondary-950 border-none ring-1 ring-secondary-200 dark:ring-secondary-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none min-h-[140px] transition-all"
                                                    value={formData.bio}
                                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                                    placeholder="Tell the community about yourself..."
                                                />
                                            </div>
                                            <div className="md:col-span-2 pt-4">
                                                <Button type="submit" className="rounded-xl h-14 px-10 flex gap-3 text-lg font-black italic shadow-2xl shadow-primary-600/30">
                                                    <Save size={22} />
                                                    Update Profile
                                                </Button>
                                            </div>
                                        </form>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <div className="w-24 h-24 bg-secondary-100 dark:bg-secondary-800 rounded-xl flex items-center justify-center mb-8 text-secondary-400 rotate-3 group-hover:rotate-0 transition-transform">
                                            <SettingsIcon section={activeSection} />
                                        </div>
                                        <h3 className="text-2xl font-black mb-3 uppercase tracking-tighter italic">
                                            {sections.find(s => s.id === activeSection)?.label} Settings
                                        </h3>
                                        <p className="text-secondary-500 max-w-sm font-medium leading-relaxed">
                                            This module is currently being optimized for the best user experience. Check back soon for full {activeSection} controls!
                                        </p>
                                        <div className="mt-10 flex gap-2">
                                            <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" />
                                            <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce delay-100" />
                                            <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce delay-200" />
                                        </div>
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

function SettingsIcon({ section }) {
    switch (section) {
        case 'account': return <Lock size={48} />;
        case 'notifications': return <Bell size={48} />;
        case 'privacy': return <Shield size={48} />;
        case 'display': return <Eye size={48} />;
        default: return <User size={48} />;
    }
}
