import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MapPin, Calendar, Users } from 'lucide-react';
import { Button, Card } from '../ui';
import { motion } from 'framer-motion';

/**
 * ProfileHeader — the cover photo + avatar + name header card.
 */
export function ProfileHeader({ profileUser, isOwnProfile, isFollowing, onFollowToggle }) {
    const navigate = useNavigate();
    return (
        <div className="relative mb-28">
            <div className="h-56 w-full rounded-2xl overflow-hidden">
                <img src={profileUser?.coverPhoto} alt="Cover" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl" />
            </div>
            <div className="absolute -bottom-16 left-6 flex items-end gap-4">
                <div className="relative">
                    <img
                        src={profileUser?.avatar}
                        alt={profileUser?.name}
                        className="w-28 h-28 rounded-2xl object-cover border-4 border-white dark:border-secondary-950 shadow-xl"
                    />
                    {profileUser?.verified && (
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white border-2 border-white dark:border-secondary-950">
                            <ShieldCheck size={16} />
                        </div>
                    )}
                </div>
            </div>
            <div className="absolute -bottom-2 right-6 flex gap-2">
                {isOwnProfile ? (
                    <Button size="sm" onClick={() => navigate('/settings')} className="rounded-xl px-5 h-9 text-xs font-bold">
                        Edit Profile
                    </Button>
                ) : (
                    <Button
                        size="sm"
                        onClick={onFollowToggle}
                        variant={isFollowing ? 'outline' : 'primary'}
                        className="rounded-xl px-5 h-9 text-xs font-bold"
                    >
                        {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                )}
            </div>
        </div>
    );
}

/**
 * ProfileInfo — name, bio, stats row.
 */
export function ProfileInfo({ profileUser }) {
    return (
        <div className="px-2 space-y-3">
            <div>
                <h2 className="text-2xl font-black tracking-tight">{profileUser?.name}</h2>
                <p className="text-sm text-secondary-500">@{profileUser?.username}</p>
            </div>
            <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed">{profileUser?.bio}</p>
            <div className="flex flex-wrap gap-4 text-xs text-secondary-500 font-medium">
                <span className="flex items-center gap-1"><MapPin size={13} /> New York</span>
                <span className="flex items-center gap-1"><Calendar size={13} /> Joined Feb 2024</span>
            </div>
            <div className="flex gap-6 pt-2">
                <div>
                    <span className="font-black text-base">{profileUser?.following?.length ?? 0}</span>
                    <span className="text-xs text-secondary-500 ml-1">Following</span>
                </div>
                <div>
                    <span className="font-black text-base">{profileUser?.followers?.length ?? 0}</span>
                    <span className="text-xs text-secondary-500 ml-1">Followers</span>
                </div>
            </div>
        </div>
    );
}

/**
 * ProfileTabBar — tab navigation for Posts / Echoes / Stored.
 */
export function ProfileTabBar({ tabs, activeTab, onTabChange }) {
    return (
        <div className="flex border-b border-secondary-200 dark:border-secondary-800 overflow-x-auto no-scrollbar mt-6">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 border-b-2 font-bold text-xs uppercase tracking-widest shrink-0 transition-all
                        ${activeTab === tab.id
                            ? 'border-primary-500 text-primary-600'
                            : 'border-transparent text-secondary-400 hover:text-secondary-600'
                        }`}
                >
                    <tab.icon size={15} />
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
