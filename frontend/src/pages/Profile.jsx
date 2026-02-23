import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { api } from '../utils/api';
import { Button, Card, Skeleton } from '../components/ui';
import PostCard from '../components/feed/PostCard';
import { Edit3, MapPin, Link as LinkIcon, Calendar, Users as UsersIcon, Grid, List, Bookmark, ShieldCheck, UserPlus, UserMinus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toggleFollow } from '../store/slices/authSlice';
import { toast } from 'react-hot-toast';

export default function Profile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector((state) => state.auth);
    const [profileUser, setProfileUser] = useState(null);
    const [userPosts, setUserPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('posts');

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const userData = await api.getUser(id);
                setProfileUser(userData);
                const allPosts = await api.getPosts();
                setUserPosts(allPosts.filter(p => p.userId === id));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    const isOwnProfile = currentUser?.id === id;
    const isFollowing = currentUser?.following.includes(id);

    const handleFollowToggle = () => {
        if (!currentUser) return navigate('/login');
        dispatch(toggleFollow(id));
        toast.success(isFollowing ? `Signal terminated with ${profileUser?.name}` : `Signal established with ${profileUser?.name}`, {
            style: { borderRadius: '14px', background: '#333', color: '#fff' }
        });
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto py-8 px-4">
                <Skeleton className="w-full h-80 rounded-xl mb-12 shadow-xl" />
                <div className="flex gap-8 mb-12 px-6">
                    <Skeleton className="w-40 h-40 rounded-xl" />
                    <div className="flex-1 space-y-4 pt-4">
                        <Skeleton className="w-64 h-10" />
                        <Skeleton className="w-full h-20" />
                    </div>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'posts', label: 'Signals', icon: Grid },
        { id: 'replies', label: 'Echoes', icon: List },
        { id: 'saved', label: 'Stored', icon: Bookmark },
    ];

    return (
        <div className="max-w-5xl mx-auto pb-20 px-2 lg:px-4">
            {/* Header Section */}
            <div className="relative mb-32">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-72 md:h-96 w-full overflow-hidden rounded-xl shadow-2xl relative group"
                >
                    <img src={profileUser?.coverPhoto} alt="cover" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </motion.div>

                <div className="absolute -bottom-24 left-4 md:left-12 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-10 w-[calc(100%-32px)] md:w-auto text-center md:text-left">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="relative"
                    >
                        <img
                            src={profileUser?.avatar}
                            alt={profileUser?.name}
                            className="w-44 h-44 md:w-56 md:h-56 rounded-xl object-cover border-8 border-white dark:border-secondary-950 shadow-2xl relative z-10"
                        />
                        {profileUser?.verified && (
                            <div className="absolute top-4 right-4 z-20 w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white border-4 border-white dark:border-secondary-950 shadow-lg">
                                <ShieldCheck size={20} />
                            </div>
                        )}
                    </motion.div>

                    <div className="mb-6 z-10">
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="text-2xl md:text-3xl font-bold tracking-tight"
                        >
                            {profileUser?.name}
                        </motion.h1>
                        <p className="text-sm text-muted font-normal mt-0.5">
                            @{profileUser?.username}
                        </p>
                    </div>
                </div>

                <div className="absolute -bottom-16 right-4 md:right-12 z-10 flex gap-2 md:gap-3 items-center">
                    {isOwnProfile ? (
                        <Button
                            onClick={() => navigate('/settings')}
                            className="rounded-2xl h-10 md:h-14 px-4 md:px-8 font-black italic shadow-2xl shadow-primary-500/30 flex gap-2 text-xs md:text-base"
                        >
                            <Edit3 size={18} />
                            EDIT
                        </Button>
                    ) : (
                        <Button
                            onClick={handleFollowToggle}
                            className={`rounded-xl h-10 md:h-14 px-5 md:px-10 font-black italic shadow-2xl transition-all flex gap-3 text-xs md:text-base
                                ${isFollowing
                                    ? 'bg-secondary-100 text-secondary-900 dark:bg-secondary-800 dark:text-white hover:bg-red-500 hover:text-white'
                                    : 'bg-primary-600'
                                }
                            `}
                        >
                            {isFollowing ? 'DISCONNECT' : 'FOLLOW'}
                        </Button>
                    )}
                    <Button variant="outline" className="w-14 h-14 p-0 rounded-xl border-2 flex items-center justify-center">
                        <UsersIcon size={24} />
                    </Button>
                </div>
            </div>

            {/* Profile Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-32">
                <div className="lg:col-span-2 space-y-12">
                    {/* Bio Bio */}
                    <div className="px-2">
                        <p className="text-base md:text-lg font-normal leading-relaxed text-secondary-800 dark:text-secondary-200">
                            {profileUser?.bio}
                        </p>

                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-muted mt-6">
                            <div className="flex items-center gap-1.5"><MapPin size={14} /> New York</div>
                            <div className="flex items-center gap-1.5 cursor-pointer hover:underline"><LinkIcon size={14} /> profile.hub</div>
                            <div className="flex items-center gap-1.5"><Calendar size={14} /> Joined February 2024</div>
                        </div>

                        <div className="flex gap-8 mt-8 py-4 border-y border-secondary-100 dark:border-secondary-800">
                            <div className="flex items-center gap-2 cursor-pointer group">
                                <span className="text-lg font-bold tracking-tight">
                                    {profileUser?.following.length}
                                </span>
                                <span className="text-sm font-normal text-muted">following</span>
                            </div>
                            <div className="flex items-center gap-2 cursor-pointer group">
                                <span className="text-lg font-bold tracking-tight">
                                    {profileUser?.followers.length}
                                </span>
                                <span className="text-sm font-normal text-muted">followers</span>
                            </div>
                        </div>
                    </div>

                    {/* Tabs Navigation */}
                    <div className="px-2">
                        <div className="flex border-b-2 border-secondary-100 dark:border-secondary-800 sticky top-0 bg-secondary-50/80 dark:bg-secondary-950/80 backdrop-blur-xl z-20 overflow-x-auto no-scrollbar">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-6 md:px-10 py-6 border-b-4 transition-all font-black text-xs uppercase tracking-[0.2em] whitespace-nowrap
                                        ${activeTab === tab.id
                                            ? 'border-primary-500 text-primary-600'
                                            : 'border-transparent text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200'
                                        }
                                    `}
                                >
                                    <tab.icon size={18} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-12 space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-500">
                            {activeTab === 'posts' && (
                                <>
                                    {userPosts.length > 0 ? userPosts.map(post => (
                                        <PostCard key={post.id} post={post} />
                                    )) : (
                                        <div className="text-center py-24 bg-secondary-100/30 dark:bg-secondary-900/10 rounded-xl border-4 border-dashed border-secondary-200 dark:border-secondary-800">
                                            <p className="text-secondary-400 font-black uppercase italic tracking-widest">No signals detected on this frequency.</p>
                                        </div>
                                    )}
                                </>
                            )}

                            {activeTab === 'replies' && (
                                <>
                                    {userPosts.length > 0 ? (
                                        <div className="space-y-4">
                                            <p className="text-xs text-secondary-500 uppercase tracking-widest font-bold px-1 mb-6">Posts {profileUser?.name?.split(' ')[0]} has commented on</p>
                                            {userPosts.filter(p => p.comments?.length > 0).length > 0
                                                ? userPosts.filter(p => p.comments?.length > 0).map(post => (
                                                    <PostCard key={post.id} post={post} />
                                                ))
                                                : (
                                                    <div className="text-center py-24 bg-secondary-100/30 dark:bg-secondary-900/10 rounded-xl border-4 border-dashed border-secondary-200 dark:border-secondary-800">
                                                        <p className="text-secondary-400 font-black uppercase italic tracking-widest">No echoes on this frequency.</p>
                                                    </div>
                                                )
                                            }
                                        </div>
                                    ) : (
                                        <div className="text-center py-24 bg-secondary-100/30 dark:bg-secondary-900/10 rounded-xl border-4 border-dashed border-secondary-200 dark:border-secondary-800">
                                            <p className="text-secondary-400 font-black uppercase italic tracking-widest">No echoes yet.</p>
                                        </div>
                                    )}
                                </>
                            )}

                            {activeTab === 'saved' && (
                                isOwnProfile ? (
                                    <div className="text-center py-24 bg-secondary-100/30 dark:bg-secondary-900/10 rounded-xl border-4 border-dashed border-secondary-200 dark:border-secondary-800">
                                        <Bookmark size={40} className="mx-auto mb-4 text-secondary-300" />
                                        <p className="text-secondary-400 font-black uppercase italic tracking-widest">Your saved posts appear here.</p>
                                        <p className="text-secondary-400 text-xs mt-2">Tap the bookmark icon on any post to save it.</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-24 bg-secondary-100/30 dark:bg-secondary-900/10 rounded-xl border-4 border-dashed border-secondary-200 dark:border-secondary-800">
                                        <p className="text-secondary-400 font-black uppercase italic tracking-widest">Stored content is private.</p>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <Card className="p-8 border-none bg-white dark:bg-secondary-900/50 shadow-2xl rounded-xl">
                        <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-secondary-400">Interests Mode</h3>
                        <div className="flex flex-wrap gap-2">
                            {profileUser?.interests.map(interest => (
                                <span key={interest} className="px-5 py-2.5 bg-secondary-50 dark:bg-secondary-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-secondary-600 dark:text-secondary-300 shadow-sm border border-secondary-100 dark:border-secondary-700/50 hover:bg-primary-500 hover:text-white transition-all cursor-crosshair">
                                    {interest}
                                </span>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-8 border-none bg-primary-600 text-white shadow-2xl rounded-xl overflow-hidden relative">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black mb-4 uppercase italic tracking-tighter">COLLECTOR ACCESS</h3>
                            <p className="text-primary-100 text-xs font-bold leading-relaxed mb-8 uppercase tracking-widest">Mint this profile as a unique digital signal asset on the ledger.</p>
                            <Button className="w-full bg-white text-primary-600 hover:bg-primary-50 rounded-xl h-14 font-black italic">MINT FREQUENCY</Button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                    </Card>
                </div>
            </div>
        </div>
    );
}
