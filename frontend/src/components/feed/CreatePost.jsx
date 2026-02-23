import React, { useState, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Image as ImageIcon, Video, Smile, MapPin, Send, X } from 'lucide-react';
import { Button, Card, EmojiPicker } from '../ui';
import { addPost } from '../../store/slices/postsSlice';
import { api } from '../../utils/api';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { sanitizePostContent, flagSuspiciousContent, postRateLimiter, validatePostContent } from '../../utils/security';

export default function CreatePost() {
    const [content, setContent] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const emojiTriggerRef = useRef(null);
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEmojiSelect = (emoji) => {
        setContent(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    const handlePost = async () => {
        if (!content.trim() && !selectedImage) return;

        // Rate limit — max 3 posts per 30 seconds
        if (!postRateLimiter.allow(user.id)) {
            const wait = Math.ceil(postRateLimiter.getRemainingMs(user.id) / 1000);
            toast.error(`Slow down! You can post again in ${wait}s.`, {
                icon: '⏱',
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            return;
        }

        // Content validation
        const { valid, errors } = validatePostContent(content);
        if (!valid && !selectedImage) {
            toast.error(errors[0]);
            return;
        }

        // Sanitize content
        const cleanContent = sanitizePostContent(content);

        // Flag suspicious content
        const { safe, flags } = flagSuspiciousContent(cleanContent);
        if (!safe) {
            toast.error('Your post contains content that cannot be shared.', {
                icon: '🚫',
                duration: 4000,
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            console.warn('Flagged post content:', flags);
            return;
        }

        setLoading(true);
        try {
            const newPost = await api.createPost({
                userId: user.id,
                content: cleanContent,
                image: selectedImage,
            });
            dispatch(addPost(newPost));
            setContent('');
            setSelectedImage(null);
            toast.success('Post shared successfully!', {
                icon: '🚀',
                style: { borderRadius: '14px', background: '#333', color: '#fff' }
            });
        } catch (error) {
            toast.error('Failed to post');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="p-3 md:p-5 mb-6 md:mb-8 shadow-xl border-secondary-100 dark:border-secondary-800 dark:bg-secondary-900/50 backdrop-blur-sm rounded-2xl md:rounded-3xl overflow-hidden">
            <div className="flex gap-3 md:gap-4">
                <img src={user?.avatar} alt={user?.name} className="w-10 h-10 md:w-12 md:h-12 rounded-xl object-cover ring-2 ring-primary-500/10 shrink-0" />
                <div className="flex-1 min-w-0">
                    <textarea
                        placeholder={`What's on your mind, ${user?.name?.split(' ')[0]}?`}
                        className="w-full bg-white dark:bg-secondary-950 border border-secondary-200 dark:border-secondary-800 rounded-2xl p-3 md:p-4 focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm md:text-base resize-none placeholder:text-secondary-400 min-h-[80px] md:min-h-[100px] font-medium transition-all"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />

                    <AnimatePresence>
                        {selectedImage && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="relative mt-4 mb-4 rounded-2xl overflow-hidden border-4 border-secondary-100 dark:border-secondary-800"
                            >
                                <img src={selectedImage} alt="Preview" className="w-full max-h-[400px] object-cover" />
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex items-center justify-between pt-4 border-t border-secondary-100 dark:border-secondary-800 flex-wrap gap-2">
                        <div className="flex gap-1 lg:gap-2">
                            <label className="p-2.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-all cursor-pointer group">
                                <ImageIcon size={20} className="group-hover:scale-110 transition-transform" />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                            </label>
                            <button className="p-2.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-xl transition-all group">
                                <Video size={20} className="group-hover:scale-110 transition-transform" />
                            </button>
                            <div className="relative">
                                <button
                                    ref={emojiTriggerRef}
                                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                    className={`p-2.5 rounded-xl transition-all group ${showEmojiPicker ? 'bg-orange-100 text-orange-600 dark:bg-orange-950/30' : 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
                                >
                                    <Smile size={20} className="group-hover:scale-110 transition-transform" />
                                </button>
                                <EmojiPicker
                                    isOpen={showEmojiPicker}
                                    triggerRef={emojiTriggerRef}
                                    onEmojiSelect={handleEmojiSelect}
                                    onClose={() => setShowEmojiPicker(false)}
                                />
                            </div>
                            <button className="p-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group hidden sm:block">
                                <MapPin size={20} className="group-hover:scale-110 transition-transform" />
                            </button>
                        </div>

                        <Button
                            onClick={handlePost}
                            disabled={(!content.trim() && !selectedImage) || loading}
                            className="rounded-xl md:rounded-2xl px-5 md:px-8 h-10 md:h-11 flex gap-2 font-bold shadow-lg shadow-primary-500/20 text-xs md:text-sm"
                        >
                            {loading ? '...' : (
                                <>
                                    <span>POST</span>
                                    <Send size={14} className="-rotate-12" />
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
    );
}
