import React, { useState, useRef } from 'react';
import { Button, Card, EmojiPicker } from '../ui';
import { Heart, MessageCircle, Share2, MoreHorizontal, Bookmark, Send, Smile, X, Link as LinkIcon, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { updatePost, deletePost as deletePostAction } from '../../store/slices/postsSlice';
import { api } from '../../utils/api';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

export default function PostCard({ post }) {
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector((state) => state.auth);
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isLiked, setIsLiked] = useState(post.likes?.includes(currentUser?.id) || post.likes?.includes(currentUser?._id));
    const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [submittingComment, setSubmittingComment] = useState(false);
    const [localComments, setLocalComments] = useState(post.comments || []);
    const emojiTriggerRef = useRef(null);
    const menuRef = useRef(null);

    // Author info — either embedded (from backend populate) or from post.user
    const author = post.user || null;

    const handleLike = async () => {
        const newLiked = !isLiked;
        setIsLiked(newLiked);
        setLikeCount(prev => newLiked ? prev + 1 : prev - 1);
        try {
            const updatedPost = await api.likePost(post.id || post._id);
            dispatch(updatePost(updatedPost));
        } catch (err) {
            // revert on error
            setIsLiked(!newLiked);
            setLikeCount(prev => newLiked ? prev - 1 : prev + 1);
            toast.error('Could not update like');
        }
    };

    const handleBookmark = () => {
        setIsBookmarked(!isBookmarked);
        toast.success(isBookmarked ? 'Removed from saved' : 'Post saved!', {
            icon: isBookmarked ? '🗑️' : '🔖',
            style: { borderRadius: '14px', background: '#333', color: '#fff' }
        });
    };

    const handleShare = () => {
        const url = `${window.location.origin}/post/${post.id || post._id}`;
        navigator.clipboard.writeText(url).then(() => {
            toast.success('Link copied to clipboard!', { icon: '🔗', style: { borderRadius: '14px', background: '#333', color: '#fff' } });
        }).catch(() => toast.success('Shared!', { icon: '📤' }));
    };

    const handleDelete = async () => {
        if (!window.confirm('Delete this post?')) return;
        try {
            await api.deletePost(post.id || post._id);
            dispatch(deletePostAction(post.id || post._id));
            toast.success('Post deleted.');
        } catch (err) {
            toast.error(err.message || 'Could not delete post');
        }
    };

    const handleEmojiSelect = (emoji) => {
        setCommentText(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || submittingComment) return;
        setSubmittingComment(true);
        try {
            const updatedPost = await api.addComment(post.id || post._id, commentText.trim());
            setLocalComments(updatedPost.comments || []);
            dispatch(updatePost(updatedPost));
            setCommentText('');
        } catch (err) {
            toast.error(err.message || 'Could not post comment');
        } finally {
            setSubmittingComment(false);
        }
    };

    const isOwner = currentUser?.id === (author?.id || author?._id?.toString())
        || currentUser?.id === post.userId;
    const isAdmin = ['Admin', 'Moderator'].includes(currentUser?.role);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6"
        >
            <Card className="overflow-hidden border-secondary-100 dark:border-secondary-800 shadow-sm hover:shadow-md transition-shadow">
                {/* Post Header */}
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img
                            src={author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${author?.name}`}
                            alt={author?.name}
                            className="w-10 h-10 rounded-full border border-secondary-100 dark:border-secondary-800"
                        />
                        <div>
                            <div className="flex items-center gap-1">
                                <p className="font-semibold text-sm hover:underline cursor-pointer">{author?.name}</p>
                                {author?.verified && <div className="w-3 h-3 bg-primary-500 rounded-full flex items-center justify-center text-[8px] text-white">✓</div>}
                            </div>
                            <p className="text-[11px] text-muted font-normal">
                                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                            </p>
                        </div>
                    </div>
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 p-1 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-all"
                        >
                            <MoreHorizontal size={20} />
                        </button>
                        <AnimatePresence>
                            {showMenu && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="absolute right-0 top-8 z-30 bg-white dark:bg-secondary-900 border border-secondary-100 dark:border-secondary-800 rounded-xl shadow-xl overflow-hidden min-w-[150px]"
                                >
                                    <button onClick={() => { handleShare(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                                        <LinkIcon size={14} /> Copy Link
                                    </button>
                                    <button onClick={() => { handleBookmark(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                                        <Bookmark size={14} /> {isBookmarked ? 'Unsave' : 'Save'}
                                    </button>
                                    {(isOwner || isAdmin) && (
                                        <button onClick={() => { handleDelete(); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors">
                                            <Trash2 size={14} /> Delete Post
                                        </button>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Post Content */}
                <div className="px-4 pb-3">
                    <p className="text-sm md:text-base whitespace-pre-wrap leading-tight md:leading-normal">{post.content}</p>
                    {post.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {post.tags.map(tag => (
                                <span key={tag} className="text-xs text-primary-500 font-semibold">#{tag}</span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Post Image */}
                {post.image && (
                    <div className="relative aspect-video overflow-hidden">
                        <img
                            src={post.image.startsWith('/uploads') ? `http://localhost:5000${post.image}` : post.image}
                            alt="post"
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                    </div>
                )}

                {/* Post Actions */}
                <div className="p-4 border-t border-secondary-50 dark:border-secondary-800/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={handleLike}
                                className={`flex items-center gap-2 transition-colors ${isLiked ? 'text-red-500' : 'text-secondary-500 hover:text-red-500'}`}
                            >
                                <motion.div whileTap={{ scale: 1.5 }}>
                                    <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
                                </motion.div>
                                <span className="text-sm font-semibold">{likeCount}</span>
                            </button>
                            <button
                                onClick={() => setShowComments(!showComments)}
                                className="flex items-center gap-2 text-secondary-500 hover:text-primary-600 transition-colors"
                            >
                                <MessageCircle size={20} />
                                <span className="text-sm font-semibold">{localComments.length}</span>
                            </button>
                            <button
                                onClick={handleShare}
                                className="flex items-center gap-2 text-secondary-500 hover:text-secondary-900 dark:hover:text-white transition-colors"
                            >
                                <Share2 size={20} />
                                <span className="text-sm font-semibold">{post.shares || 0}</span>
                            </button>
                        </div>
                        <button onClick={handleBookmark} className={`transition-colors ${isBookmarked ? 'text-primary-600' : 'text-secondary-500 hover:text-primary-600'}`}>
                            <Bookmark size={20} fill={isBookmarked ? "currentColor" : "none"} />
                        </button>
                    </div>
                </div>

                {/* Comments Section */}
                <AnimatePresence>
                    {showComments && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-secondary-50 dark:bg-secondary-950/30 border-t border-secondary-50 dark:border-secondary-800/50"
                        >
                            <div className="p-4 space-y-4">
                                {localComments.map(comment => (
                                    <Comment key={comment.id || comment._id} comment={comment} />
                                ))}

                                <form onSubmit={handleComment} className="flex gap-3 mt-4">
                                    <img src={currentUser?.avatar} className="w-8 h-8 rounded-full flex-shrink-0" alt="" />
                                    <div className="flex-1 relative flex items-center gap-2">
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                placeholder="Write a comment..."
                                                className="w-full bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-800 rounded-full px-4 py-1.5 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                value={commentText}
                                                onChange={(e) => setCommentText(e.target.value)}
                                                disabled={submittingComment}
                                            />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                                <button
                                                    ref={emojiTriggerRef}
                                                    type="button"
                                                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                                    className="text-secondary-400 hover:text-orange-500 transition-colors"
                                                >
                                                    <Smile size={16} />
                                                </button>
                                                <button type="submit" className="text-primary-500 hover:text-primary-600" disabled={submittingComment}>
                                                    <Send size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <EmojiPicker
                                            isOpen={showEmojiPicker}
                                            triggerRef={emojiTriggerRef}
                                            onEmojiSelect={handleEmojiSelect}
                                            onClose={() => setShowEmojiPicker(false)}
                                        />
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </motion.div>
    );
}

function Comment({ comment }) {
    // Comment user is populated from backend
    const commentUser = comment.user || null;

    return (
        <div className="flex gap-3">
            <img
                src={commentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${commentUser?.name}`}
                className="w-8 h-8 rounded-full flex-shrink-0"
                alt=""
            />
            <div className="flex-1 bg-white dark:bg-secondary-900 p-3 rounded-2xl rounded-tl-none border border-secondary-100 dark:border-secondary-800/50">
                <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold text-main uppercase tracking-wider">{commentUser?.name}</p>
                    <span className="text-[10px] text-secondary-500">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                </div>
                <p className="text-sm font-normal">{comment.content}</p>
            </div>
        </div>
    );
}
