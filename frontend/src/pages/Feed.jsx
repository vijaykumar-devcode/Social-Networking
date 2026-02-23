import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setPosts } from '../store/slices/postsSlice';
import { api } from '../utils/api';
import CreatePost from '../components/feed/CreatePost';
import PostCard from '../components/feed/PostCard';
import StatusBar from '../components/feed/StatusBar';
import { Skeleton } from '../components/ui';

export default function Feed() {
    const dispatch = useDispatch();
    const { posts: postsFromStore } = useSelector((state) => state.posts);
    const { user } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('Latest');

    useEffect(() => {
        const loadPosts = async () => {
            try {
                const data = await api.getPosts();
                dispatch(setPosts(data));
            } catch (error) {
                console.error('Failed to fetch posts:', error);
            } finally {
                setLoading(false);
            }
        };
        loadPosts();
    }, [dispatch]);

    const filteredPosts = (() => {
        let posts = [...postsFromStore];
        if (activeFilter === 'Trending') {
            posts.sort((a, b) => b.likes.length - a.likes.length);
        } else if (activeFilter === 'Following') {
            posts = posts.filter(p => user?.following?.includes(p.userId) || p.userId === user?.id);
        } else {
            // Latest — newest first
            posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return posts;
    })();

    return (
        <div className="max-w-6xl mx-auto py-4 lg:py-8 px-3 md:px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 px-2">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold tracking-tight">News Feed</h1>
                    <p className="text-[10px] md:text-xs text-muted font-normal mt-1">Live updates from your network</p>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                    {['Latest', 'Trending', 'Following'].map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`text-[10px] md:text-xs font-bold px-3 py-1.5 rounded-full border transition-all whitespace-nowrap shadow-sm
                                ${activeFilter === filter
                                    ? 'bg-primary-600 text-white border-primary-600 shadow-primary-500/30'
                                    : 'bg-white dark:bg-secondary-900 border-secondary-100 dark:border-secondary-800 text-muted hover:bg-primary-600 hover:text-white hover:border-primary-600'
                                }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            <StatusBar />

            <CreatePost />

            <div className="space-y-6">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="bg-white dark:bg-secondary-900 p-4 rounded-xl border border-secondary-100 dark:border-secondary-800 space-y-4">
                            <div className="flex items-center gap-3">
                                <Skeleton className="w-10 h-10 rounded-full" />
                                <div className="space-y-2">
                                    <Skeleton className="w-32 h-3" />
                                    <Skeleton className="w-20 h-2" />
                                </div>
                            </div>
                            <Skeleton className="w-full h-40 rounded-xl" />
                            <div className="flex gap-4">
                                <Skeleton className="w-12 h-4" />
                                <Skeleton className="w-12 h-4" />
                            </div>
                        </div>
                    ))
                ) : (
                    filteredPosts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))
                )}
            </div>

            {!loading && filteredPosts.length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-secondary-900 rounded-2xl border-2 border-dashed border-secondary-200 dark:border-secondary-800">
                    <p className="text-secondary-500 font-medium">
                        {activeFilter === 'Following'
                            ? "No posts from people you follow yet. Start following someone!"
                            : "No posts to show. Start by sharing something!"}
                    </p>
                </div>
            )}
        </div>
    );
}
