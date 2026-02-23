import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { setStatuses, addStatus, markStatusViewed } from '../../store/slices/statusSlice';
import { api } from '../../utils/api';
import { formatDistanceToNow } from 'date-fns';
import { X, Plus, ChevronLeft, ChevronRight, Eye, Smile, Image as ImageIcon, Type, Send } from 'lucide-react';
import EmojiPicker from '../ui/EmojiPicker';

const GRADIENTS = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    'linear-gradient(135deg, #fda085 0%, #f6d365 100%)',
    'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
];

/* ─── Status Ring Avatar ──────────────────────────────────────────────── */
function StatusRing({ hasStatus, viewed, size = 56 }) {
    if (!hasStatus) return null;
    return (
        <div
            className="absolute inset-0 rounded-full p-[2.5px]"
            style={{
                background: viewed
                    ? 'conic-gradient(#94a3b8, #94a3b8)'
                    : 'conic-gradient(#6366f1, #8b5cf6, #ec4899, #f43f5e, #6366f1)',
            }}
        />
    );
}

/* ─── Viewer Modal ────────────────────────────────────────────────────── */
function StatusViewer({ statusGroup, onClose, currentUserId, users, allStatuses, activeGroupIndex, onChangeGroup }) {
    const dispatch = useDispatch();
    const [itemIndex, setItemIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const progressRef = useRef(null);
    const DURATION = 5000; // ms per item
    const user = users[statusGroup.userId];

    const items = statusGroup?.items || [];
    const currentItem = items[itemIndex];

    const goNext = useCallback(() => {
        if (itemIndex < items.length - 1) {
            setItemIndex(i => i + 1);
            setProgress(0);
        } else if (activeGroupIndex < allStatuses.length - 1) {
            onChangeGroup(activeGroupIndex + 1);
        } else {
            onClose();
        }
    }, [itemIndex, items.length, activeGroupIndex, allStatuses.length, onChangeGroup, onClose]);

    const goPrev = useCallback(() => {
        if (itemIndex > 0) {
            setItemIndex(i => i - 1);
            setProgress(0);
        } else if (activeGroupIndex > 0) {
            onChangeGroup(activeGroupIndex - 1);
        }
    }, [itemIndex, activeGroupIndex, onChangeGroup]);

    // Auto-progress
    useEffect(() => {
        setItemIndex(0);
        setProgress(0);
    }, [statusGroup]);

    useEffect(() => {
        const start = Date.now();
        const tick = () => {
            const elapsed = Date.now() - start;
            const pct = Math.min((elapsed / DURATION) * 100, 100);
            setProgress(pct);
            if (pct < 100) {
                progressRef.current = requestAnimationFrame(tick);
            } else {
                goNext();
            }
        };
        progressRef.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(progressRef.current);
    }, [itemIndex, statusGroup, goNext]);

    // Mark viewed
    useEffect(() => {
        if (statusGroup && currentUserId !== statusGroup.userId) {
            api.markStatusViewed(statusGroup.id, currentUserId);
            dispatch(markStatusViewed({ statusId: statusGroup.id, userId: currentUserId }));
        }
    }, [statusGroup, currentUserId, dispatch]);

    if (!statusGroup || !currentItem) return null;

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-md"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative w-full max-w-sm h-[85vh] rounded-3xl overflow-hidden shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                {/* Background */}
                {currentItem.type === 'text' ? (
                    <div
                        className="absolute inset-0"
                        style={{ background: currentItem.bg }}
                    />
                ) : (
                    <img
                        src={currentItem.content}
                        alt="status"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                )}

                {/* Dark overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />

                {/* Progress bars */}
                <div className="absolute top-4 left-4 right-4 flex gap-1 z-10">
                    {items.map((_, i) => (
                        <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white rounded-full transition-none"
                                style={{
                                    width: i < itemIndex ? '100%' : i === itemIndex ? `${progress}%` : '0%',
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Header */}
                <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <img
                            src={user?.avatar}
                            alt={user?.name}
                            className="w-9 h-9 rounded-full border-2 border-white object-cover"
                        />
                        <div>
                            <p className="text-white font-bold text-sm leading-tight">{user?.name}</p>
                            <p className="text-white/70 text-[10px]">
                                {currentItem.createdAt ? formatDistanceToNow(new Date(currentItem.createdAt), { addSuffix: true }) : ''}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {statusGroup.viewedBy?.length > 0 && currentUserId === statusGroup.userId && (
                            <div className="flex items-center gap-1 text-white/80 text-xs">
                                <Eye size={13} />
                                <span>{statusGroup.viewedBy.length}</span>
                            </div>
                        )}
                        <button onClick={onClose} className="text-white/80 hover:text-white p-1">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content (text only) */}
                {currentItem.type === 'text' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10">
                        {currentItem.emoji && (
                            <span className="text-5xl mb-4">{currentItem.emoji}</span>
                        )}
                        <p className="text-white text-xl font-bold leading-relaxed">
                            {currentItem.content}
                        </p>
                    </div>
                )}

                {/* Tap zones */}
                <button
                    className="absolute left-0 top-0 w-1/3 h-full z-20"
                    onClick={goPrev}
                    aria-label="Previous"
                />
                <button
                    className="absolute right-0 top-0 w-1/3 h-full z-20"
                    onClick={goNext}
                    aria-label="Next"
                />

                {/* Navigation arrows */}
                {(activeGroupIndex > 0 || itemIndex > 0) && (
                    <button
                        onClick={goPrev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 z-30 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white rounded-full p-2 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                )}
                <button
                    onClick={goNext}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-30 bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white rounded-full p-2 transition-all"
                >
                    <ChevronRight size={20} />
                </button>
            </motion.div>
        </motion.div>,
        document.body
    );
}

/* ─── Create Status Modal ─────────────────────────────────────────────── */
function CreateStatusModal({ onClose, onSubmit }) {
    const [tab, setTab] = useState('text'); // 'text' | 'image'
    const [text, setText] = useState('');
    const [selectedBg, setSelectedBg] = useState(GRADIENTS[0]);
    const [emoji, setEmoji] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const emojiTriggerRef = useRef(null);
    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = () => {
        if (tab === 'text' && !text.trim()) return;
        if (tab === 'image' && !imagePreview) return;
        onSubmit({
            type: tab,
            content: tab === 'text' ? text : imagePreview,
            bg: selectedBg,
            emoji: tab === 'text' ? emoji : '',
        });
    };

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white dark:bg-secondary-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-800">
                    <h2 className="text-lg font-black uppercase tracking-tight">Create Status</h2>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors">
                        <X size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 p-4 pb-0">
                    {[
                        { id: 'text', label: 'Text', icon: Type },
                        { id: 'image', label: 'Photo', icon: ImageIcon },
                    ].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setTab(id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === id
                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                : 'text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800'
                                }`}
                        >
                            <Icon size={15} />
                            {label}
                        </button>
                    ))}
                </div>

                <div className="p-4 space-y-4">
                    {tab === 'text' ? (
                        <>
                            {/* Live preview */}
                            <div
                                className="relative w-full h-48 rounded-2xl flex flex-col items-center justify-center overflow-hidden"
                                style={{ background: selectedBg }}
                            >
                                {emoji && <span className="text-4xl mb-2">{emoji}</span>}
                                <p className="text-white font-bold text-center px-6 text-sm leading-relaxed">
                                    {text || 'Your status text appears here...'}
                                </p>
                            </div>

                            {/* Text input */}
                            <textarea
                                className="w-full bg-secondary-50 dark:bg-secondary-950 border border-secondary-200 dark:border-secondary-800 rounded-2xl p-3 text-sm font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none placeholder:text-secondary-400"
                                placeholder="What's on your mind?"
                                rows={3}
                                value={text}
                                onChange={e => setText(e.target.value)}
                                maxLength={200}
                            />
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-secondary-400 font-medium">{text.length}/200</span>
                                    {/* Emoji */}
                                    <div className="relative">
                                        <button
                                            ref={emojiTriggerRef}
                                            type="button"
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            className="p-2 rounded-xl text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-sm font-bold"
                                        >
                                            <Smile size={18} />
                                        </button>
                                        <EmojiPicker
                                            isOpen={showEmojiPicker}
                                            triggerRef={emojiTriggerRef}
                                            onEmojiSelect={(e) => { setEmoji(e); setShowEmojiPicker(false); }}
                                            onClose={() => setShowEmojiPicker(false)}
                                        />
                                    </div>
                                    {emoji && (
                                        <button onClick={() => setEmoji('')} className="text-xs text-secondary-400 hover:text-red-500">
                                            Remove {emoji}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Background picker */}
                            <div>
                                <p className="text-xs font-black uppercase tracking-widest text-secondary-400 mb-2">Background</p>
                                <div className="flex gap-2 flex-wrap">
                                    {GRADIENTS.map((g, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedBg(g)}
                                            className={`w-8 h-8 rounded-full transition-all ${selectedBg === g ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-105'}`}
                                            style={{ background: g }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {imagePreview ? (
                                <div className="relative w-full h-56 rounded-2xl overflow-hidden">
                                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                                    <button
                                        onClick={() => setImagePreview(null)}
                                        className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full hover:bg-black/80 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full h-48 border-2 border-dashed border-secondary-200 dark:border-secondary-700 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all group"
                                >
                                    <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-800 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 rounded-xl flex items-center justify-center transition-colors">
                                        <ImageIcon size={22} className="text-secondary-400 group-hover:text-primary-500" />
                                    </div>
                                    <p className="text-sm font-bold text-secondary-400 group-hover:text-primary-500">Click to upload a photo</p>
                                </button>
                            )}
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        </>
                    )}

                    {/* Submit */}
                    <button
                        onClick={handleSubmit}
                        disabled={tab === 'text' ? !text.trim() : !imagePreview}
                        className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-2xl transition-all shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2"
                    >
                        <Send size={16} className="-rotate-12" />
                        Share Status
                    </button>
                </div>
            </motion.div>
        </motion.div>,
        document.body
    );
}

/* ─── Main StatusBar ──────────────────────────────────────────────────── */
export default function StatusBar() {
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector(state => state.auth);
    const { statuses } = useSelector(state => state.status);
    const [userMap, setUserMap] = useState({});
    const [viewingGroup, setViewingGroup] = useState(null);
    const [activeGroupIndex, setActiveGroupIndex] = useState(0);
    const [showCreate, setShowCreate] = useState(false);

    // Load statuses
    useEffect(() => {
        api.getStatuses().then(data => dispatch(setStatuses(data)));
    }, [dispatch]);

    // Load all users referenced
    useEffect(() => {
        const isObjectId = (id) => /^[a-f\d]{24}$/i.test(id);
        const userIds = [...new Set(statuses.map(s => s.userId))];
        userIds.forEach(uid => {
            // Skip plain numeric/mock IDs that are not valid MongoDB ObjectIds
            if (!isObjectId(uid)) return;
            if (!userMap[uid]) {
                api.getUser(uid).then(u => setUserMap(prev => ({ ...prev, [uid]: u }))).catch(() => { });
            }
        });
    }, [statuses]);

    const myStatus = statuses.find(s => s.userId === currentUser.id);

    // Sort: current user first, then others; unseen first
    const otherStatuses = statuses
        .filter(s => s.userId !== currentUser.id)
        .sort((a, b) => {
            const aViewed = a.viewedBy.includes(currentUser.id);
            const bViewed = b.viewedBy.includes(currentUser.id);
            if (aViewed !== bViewed) return aViewed ? 1 : -1;
            return new Date(b.updatedAt) - new Date(a.updatedAt);
        });

    const openViewer = (status, idx) => {
        setViewingGroup(status);
        setActiveGroupIndex(idx);
    };

    const handleChangeGroup = (newIdx) => {
        setViewingGroup(otherStatuses[newIdx]);
        setActiveGroupIndex(newIdx);
    };

    const handleCreateStatus = async (item) => {
        const result = await api.addStatus(currentUser.id, item);
        dispatch(addStatus({ userId: currentUser.id, item: result.items[0] }));
        setShowCreate(false);
    };

    return (
        <>
            <div className="mb-6">
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 px-1">
                    {/* My Status */}
                    <div className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group">
                        <button
                            onClick={() => myStatus ? openViewer(myStatus, -1) : setShowCreate(true)}
                            className="relative"
                        >
                            <div className="relative w-14 h-14">
                                {myStatus && (
                                    <div
                                        className="absolute inset-0 rounded-full p-[2.5px]"
                                        style={{
                                            background: 'conic-gradient(#6366f1, #8b5cf6, #ec4899, #f43f5e, #6366f1)',
                                        }}
                                    />
                                )}
                                <img
                                    src={currentUser.avatar}
                                    alt={currentUser.name}
                                    className="absolute inset-[3px] rounded-full object-cover border-2 border-white dark:border-secondary-900"
                                />
                                {/* Add button overlay */}
                                {!myStatus && (
                                    <div className="absolute inset-0 rounded-full bg-primary-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    </div>
                                )}
                                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center border-2 border-white dark:border-secondary-900 shadow-lg">
                                    <Plus size={11} className="text-white" strokeWidth={3} />
                                </div>
                            </div>
                        </button>
                        <span className="text-[10px] font-black text-secondary-500 uppercase tracking-tight">
                            {myStatus ? 'My Status' : 'Add Status'}
                        </span>
                    </div>

                    {/* Divider */}
                    {otherStatuses.length > 0 && (
                        <div className="w-px h-16 self-center bg-secondary-200 dark:bg-secondary-800 shrink-0" />
                    )}

                    {/* Others' Statuses */}
                    {otherStatuses.map((status, idx) => {
                        const user = userMap[status.userId];
                        const isViewed = status.viewedBy.includes(currentUser.id);
                        return (
                            <div
                                key={status.id}
                                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
                                onClick={() => openViewer(status, idx)}
                            >
                                <div className="relative w-14 h-14">
                                    <div
                                        className="absolute inset-0 rounded-full p-[2.5px]"
                                        style={{
                                            background: isViewed
                                                ? '#94a3b8'
                                                : 'conic-gradient(#6366f1, #8b5cf6, #ec4899, #f43f5e, #6366f1)',
                                        }}
                                    />
                                    <img
                                        src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${status.userId}`}
                                        alt={user?.name}
                                        className="absolute inset-[3px] rounded-full object-cover border-2 border-white dark:border-secondary-900 group-hover:scale-105 transition-transform"
                                    />
                                </div>
                                <span className="text-[10px] font-bold text-secondary-600 dark:text-secondary-400 max-w-[56px] truncate text-center">
                                    {user?.name?.split(' ')[0] || '...'}
                                </span>
                            </div>
                        );
                    })}

                    {/* Empty state */}
                    {otherStatuses.length === 0 && (
                        <div className="flex items-center gap-3 px-2 py-1">
                            <p className="text-xs text-secondary-400 font-medium italic">No statuses from your network yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Viewer */}
            <AnimatePresence>
                {viewingGroup && (
                    <StatusViewer
                        statusGroup={viewingGroup}
                        onClose={() => setViewingGroup(null)}
                        currentUserId={currentUser.id}
                        users={userMap}
                        allStatuses={viewingGroup.userId === currentUser.id ? [viewingGroup] : otherStatuses}
                        activeGroupIndex={viewingGroup.userId === currentUser.id ? 0 : activeGroupIndex}
                        onChangeGroup={viewingGroup.userId === currentUser.id ? () => { } : handleChangeGroup}
                    />
                )}
            </AnimatePresence>

            {/* Create Modal */}
            <AnimatePresence>
                {showCreate && (
                    <CreateStatusModal
                        onClose={() => setShowCreate(false)}
                        onSubmit={handleCreateStatus}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
