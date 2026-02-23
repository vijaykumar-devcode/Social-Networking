import React, { useState, useMemo } from 'react';
import { Search, TrendingUp, Hash, Users, Zap, Filter, ArrowRight, ShieldCheck, Star, Newspaper, Mic2, AlertCircle } from 'lucide-react';
import { Card, Input, Button } from '../components/ui';
import { motion, AnimatePresence } from 'framer-motion';

const trendingTags = [
    { tag: '#React19', count: '125k snippets', growth: '+25%', category: 'Code' },
    { tag: '#ViteJS', count: '89k snippets', growth: '+12%', category: 'DevTools' },
    { tag: '#Tailwind4', count: '56k snippets', growth: '+85%', category: 'Design' },
    { tag: '#FrontEndPro', count: '42k snippets', growth: '+15%', category: 'Career' },
    { tag: '#WebDevelopment', count: '230k snippets', growth: '+5%', category: 'Tech' },
    { tag: '#DeepSeek', count: '18k snippets', growth: '+120%', category: 'AI' },
];

const communities = [
    { title: 'Design Systems', members: '12k', active: '450', color: 'from-blue-600 to-cyan-500' },
    { title: 'React Enthusiasts', members: '45k', active: '1.2k', color: 'from-cyan-600 to-blue-500' },
    { title: 'Open Source Hub', members: '8k', active: '210', color: 'from-indigo-600 to-purple-500' },
    { title: 'Frontend Masters', members: '15k', active: '680', color: 'from-purple-600 to-pink-500' },
];

const newsItems = [
    { title: 'React 19 goes stable with new concurrent features', time: '2h ago', category: 'Tech', source: 'TechCrunch', urgent: false },
    { title: 'Tailwind CSS v4 released — major performance improvements', time: '5h ago', category: 'Design', source: 'CSS-Tricks', urgent: false },
    { title: 'Vite 6.0 drops with lightning-fast HMR improvements', time: '8h ago', category: 'DevTools', source: 'Dev.to', urgent: false },
    { title: 'OpenAI announces GPT-5 with real-time reasoning', time: '12h ago', category: 'AI', source: 'The Verge', urgent: true },
    { title: 'GitHub Copilot now supports voice coding in VS Code', time: '1d ago', category: 'Tools', source: 'GitHub Blog', urgent: false },
    { title: 'Bun 2.0 ships with native SQLite and 3x faster bundler', time: '1d ago', category: 'Runtime', source: 'Hacker News', urgent: false },
];

const creators = [
    { name: 'Alex Chen', handle: '@alexcodes', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AlexChen', followers: '128k', niche: 'React & TypeScript', verified: true },
    { name: 'Sarah Designs', handle: '@sarahux', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SarahDesigns', followers: '89k', niche: 'UI/UX Design', verified: true },
    { name: 'Dev Mike', handle: '@devmike', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DevMike', followers: '56k', niche: 'Fullstack Dev', verified: false },
    { name: 'AI Jasmine', handle: '@ai_jasmine', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AIJasmine', followers: '211k', niche: 'AI & ML', verified: true },
    { name: 'Grid Greg', handle: '@gridgreg', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GridGreg', followers: '44k', niche: 'CSS Wizardry', verified: false },
    { name: 'TechLaura', handle: '@techlaura', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TechLaura', followers: '72k', niche: 'Open Source', verified: true },
];

export default function Explore() {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('trending');

    // Unified search filter across all tabs
    const filteredTrending = useMemo(() =>
        trendingTags.filter(t =>
            t.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.category.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]);

    const filteredCommunities = useMemo(() =>
        communities.filter(c =>
            c.title.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]);

    const filteredNews = useMemo(() =>
        newsItems.filter(n =>
            n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            n.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            n.source.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]);

    const filteredCreators = useMemo(() =>
        creators.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.niche.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]);

    const hasNoResults = {
        trending: filteredTrending.length === 0,
        communities: filteredCommunities.length === 0,
        news: filteredNews.length === 0,
        creators: filteredCreators.length === 0,
    };

    return (
        <div className="max-w-6xl mx-auto py-4 lg:py-8 px-2 lg:px-4">
            <div className="mb-12">
                <div className="flex items-center justify-between mb-8 px-2">
                    <div>
                        <h1 className="text-4xl font-black text-secondary-900 dark:text-white uppercase tracking-tighter italic flex items-center gap-3">
                            Discovery <Zap className="text-primary-500 fill-primary-500 animate-pulse" size={32} />
                        </h1>
                        <p className="text-secondary-500 font-bold uppercase tracking-[0.2em] text-[10px]">Uncover the next big thing</p>
                    </div>
                </div>

                <div className="relative group px-2">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary-500/20 to-purple-500/20 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity rounded-2xl" />
                    <div className="relative flex items-center bg-white dark:bg-secondary-950 rounded-xl border border-secondary-200 dark:border-secondary-800 shadow-xl overflow-hidden focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all">
                        <div className="flex items-center pl-4 pr-2 text-secondary-400 group-focus-within:text-primary-500 transition-colors">
                            <Search size={20} />
                        </div>
                        <Input
                            className="h-14 border-none bg-transparent shadow-none ring-0 focus-visible:ring-0 text-base md:text-lg font-medium placeholder:text-secondary-400 py-4 px-2"
                            placeholder="Search trends, communities, news, creators..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="pr-4 text-secondary-400 hover:text-secondary-600 transition-colors text-xs font-bold uppercase"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-4 mb-10 overflow-x-auto pb-4 px-2 no-scrollbar">
                {[
                    { id: 'trending', label: 'Trending', icon: TrendingUp },
                    { id: 'communities', label: 'Communities', icon: Users },
                    { id: 'news', label: 'News', icon: Newspaper },
                    { id: 'creators', label: 'Creators', icon: Mic2 },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all whitespace-nowrap
                            ${activeTab === tab.id
                                ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/30'
                                : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-500 hover:bg-secondary-200 dark:hover:bg-secondary-700'
                            }
                        `}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                        {searchTerm && hasNoResults[tab.id] && activeTab !== tab.id && (
                            <span className="w-2 h-2 rounded-full bg-red-400" />
                        )}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-12">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* ── TRENDING ── */}
                            {activeTab === 'trending' && (
                                <div className="space-y-8">
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-xl font-bold tracking-tight">
                                            Trending Signals
                                            {searchTerm && <span className="text-sm font-normal text-secondary-400 ml-2">— "{searchTerm}"</span>}
                                        </h2>
                                    </div>
                                    {filteredTrending.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            {filteredTrending.map((item) => (
                                                <Card key={item.tag} className="p-6 md:p-8 border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-lg hover:shadow-2xl rounded-2xl group hover:-translate-y-1.5 transition-all duration-300">
                                                    <div className="flex justify-between items-start mb-6">
                                                        <span className="text-[10px] font-bold text-primary-600 bg-primary-100/50 dark:bg-primary-950/50 px-3 py-1.5 rounded-lg uppercase tracking-widest ring-1 ring-primary-500/20">
                                                            {item.category}
                                                        </span>
                                                        <span className="text-xs font-bold text-green-500 flex items-center gap-1 bg-green-50 dark:bg-green-950/30 px-2 py-1 rounded-lg shrink-0">
                                                            <TrendingUp size={14} /> {item.growth}
                                                        </span>
                                                    </div>
                                                    <h4 className="text-xl md:text-2xl font-bold mb-2 uppercase break-all group-hover:text-primary-500 transition-colors leading-tight">{item.tag}</h4>
                                                    <p className="text-[10px] text-muted font-bold uppercase tracking-[0.2em]">{item.count}</p>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : <EmptySearch query={searchTerm} />}
                                </div>
                            )}

                            {/* ── COMMUNITIES ── */}
                            {activeTab === 'communities' && (
                                <div className="space-y-8">
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-xl font-bold tracking-tight">
                                            Featured Communities
                                            {searchTerm && <span className="text-sm font-normal text-secondary-400 ml-2">— "{searchTerm}"</span>}
                                        </h2>
                                    </div>
                                    {filteredCommunities.length > 0 ? (
                                        <div className="space-y-6">
                                            {filteredCommunities.map((c) => (
                                                <Card key={c.title} className="p-5 md:p-6 flex items-center justify-between border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-md hover:shadow-xl rounded-2xl group hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-all duration-300">
                                                    <div className="flex items-center gap-4 md:gap-6 min-w-0">
                                                        <div className={`w-16 h-16 md:w-20 md:h-20 rounded-xl flex shrink-0 items-center justify-center text-white text-2xl md:text-3xl font-bold bg-gradient-to-br ${c.color} shadow-lg ring-4 ring-white dark:ring-secondary-800 transition-transform group-hover:scale-105`}>
                                                            {c.title[0]}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h4 className="text-lg md:text-xl font-bold uppercase tracking-tight group-hover:text-primary-500 transition-colors truncate">{c.title}</h4>
                                                            <div className="flex flex-wrap items-center gap-2 md:gap-4 mt-1 md:mt-2">
                                                                <span className="text-[10px] font-bold text-muted uppercase tracking-widest">{c.members} members</span>
                                                                <div className="hidden md:block w-1.5 h-1.5 bg-secondary-200 rounded-full" />
                                                                <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">{c.active} active now</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Button variant="outline" className="hidden sm:flex rounded-lg h-10 md:h-12 px-6 md:px-8 font-bold border-2 border-primary-500/20 hover:border-primary-500 hover:bg-primary-500 hover:text-white transition-all uppercase tracking-tighter shrink-0">Join</Button>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : <EmptySearch query={searchTerm} />}
                                </div>
                            )}

                            {/* ── NEWS ── */}
                            {activeTab === 'news' && (
                                <div className="space-y-8">
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-xl font-bold tracking-tight">
                                            Latest in Tech
                                            {searchTerm && <span className="text-sm font-normal text-secondary-400 ml-2">— "{searchTerm}"</span>}
                                        </h2>
                                    </div>
                                    {filteredNews.length > 0 ? (
                                        <div className="space-y-4">
                                            {filteredNews.map((item, i) => (
                                                <Card key={i} className="p-5 md:p-6 border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-sm hover:shadow-md rounded-2xl group hover:-translate-y-0.5 transition-all duration-300 cursor-pointer">
                                                    <div className="flex items-start gap-4">
                                                        <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${item.urgent ? 'bg-red-100 dark:bg-red-950/20 text-red-500' : 'bg-primary-100 dark:bg-primary-950/20 text-primary-500'}`}>
                                                            {item.urgent ? <AlertCircle size={20} /> : <Newspaper size={20} />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${item.urgent ? 'bg-red-500 text-white' : 'bg-primary-100 dark:bg-primary-950/50 text-primary-600'}`}>
                                                                    {item.urgent ? '🔴 Breaking' : item.category}
                                                                </span>
                                                                <span className="text-[10px] text-muted font-bold">{item.source}</span>
                                                            </div>
                                                            <h4 className="text-sm md:text-base font-bold group-hover:text-primary-500 transition-colors leading-snug">{item.title}</h4>
                                                            <p className="text-[10px] text-muted mt-1.5 font-medium">{item.time}</p>
                                                        </div>
                                                    </div>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : <EmptySearch query={searchTerm} />}
                                </div>
                            )}

                            {/* ── CREATORS ── */}
                            {activeTab === 'creators' && (
                                <div className="space-y-8">
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-xl font-bold tracking-tight">
                                            Featured Creators
                                            {searchTerm && <span className="text-sm font-normal text-secondary-400 ml-2">— "{searchTerm}"</span>}
                                        </h2>
                                    </div>
                                    {filteredCreators.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            {filteredCreators.map((creator) => (
                                                <Card key={creator.handle} className="p-5 md:p-6 border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-md hover:shadow-xl rounded-2xl group hover:-translate-y-1 transition-all duration-300">
                                                    <div className="flex items-center gap-4 mb-4">
                                                        <img src={creator.avatar} alt={creator.name} className="w-14 h-14 rounded-xl object-cover ring-2 ring-primary-500/10 group-hover:ring-primary-500/40 transition-all" />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <p className="font-bold text-base truncate">{creator.name}</p>
                                                                {creator.verified && <div className="w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center text-[8px] text-white shrink-0">✓</div>}
                                                            </div>
                                                            <p className="text-xs text-secondary-500">{creator.handle}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Niche</p>
                                                            <p className="text-sm font-semibold">{creator.niche}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Followers</p>
                                                            <p className="text-sm font-bold text-primary-600">{creator.followers}</p>
                                                        </div>
                                                    </div>
                                                    <Button className="w-full mt-4 rounded-xl h-9 text-xs font-bold">Follow Creator</Button>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : <EmptySearch query={searchTerm} />}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="space-y-10">
                    <Card className="p-8 bg-black text-white border-none shadow-2xl rounded-xl overflow-hidden relative group">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mb-6 shadow-xl shadow-primary-600/50 group-hover:scale-110 transition-transform">
                                <Star size={24} className="fill-white" />
                            </div>
                            <h3 className="text-3xl font-black mb-3 uppercase italic tracking-tighter leading-none">PREMIUM ACCESS</h3>
                            <p className="text-secondary-400 text-xs font-bold mb-8 leading-relaxed uppercase tracking-widest">Unlock advanced optics, custom frequency badges, and ad-free experience.</p>
                            <Button className="w-full bg-white text-black hover:bg-primary-500 hover:text-white rounded-xl h-14 font-black italic shadow-xl transition-all">ACTIVATE NOW</Button>
                        </div>
                        <div className="absolute top-0 right-0 w-48 h-48 bg-primary-600/20 blur-[100px] rounded-full" />
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-600/20 blur-[80px] rounded-full" />
                    </Card>

                    <Card className="p-8 border-none bg-white dark:bg-secondary-900/50 shadow-xl rounded-xl">
                        <h3 className="text-sm font-black mb-6 uppercase tracking-widest flex items-center gap-2">
                            <ShieldCheck size={20} className="text-secondary-400" />
                            Safety Protocols
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5" />
                                <p className="text-xs text-muted font-bold leading-relaxed">Verified signals only from authenticated inhabitants.</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5" />
                                <p className="text-xs text-muted font-bold leading-relaxed">End-to-end encrypted discovery patterns.</p>
                            </div>
                        </div>
                    </Card>

                    <div className="px-2">
                        <h3 className="text-[10px] font-black mb-6 uppercase tracking-[0.3em] text-secondary-400 px-1">Deep Frequency Index</h3>
                        <div className="flex flex-wrap gap-2">
                            {['Cybersec', 'BioTech', 'Quantum', 'NFT2.0', 'SaaS', 'Neuros', 'Econ'].map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => { setSearchTerm(tag); setActiveTab('trending'); }}
                                    className="px-4 py-2 rounded-xl bg-secondary-100 dark:bg-secondary-800 text-xs font-black text-secondary-600 dark:text-secondary-300 hover:bg-primary-500 hover:text-white hover:shadow-lg hover:shadow-primary-500/20 transition-all uppercase tracking-widest"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function EmptySearch({ query }) {
    return (
        <div className="text-center py-16 bg-secondary-50 dark:bg-secondary-900/30 rounded-2xl border-2 border-dashed border-secondary-200 dark:border-secondary-800">
            <Search size={32} className="mx-auto mb-3 text-secondary-300" />
            <p className="text-secondary-400 font-bold">No results for <span className="text-primary-500">"{query}"</span></p>
            <p className="text-secondary-400 text-xs mt-1">Try a different search term</p>
        </div>
    );
}
