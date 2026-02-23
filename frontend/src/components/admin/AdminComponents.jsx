import React from 'react';
import { Users, FileText, MessageSquare, TrendingUp, Activity, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * StatCard — a single analytics stat tile for the admin dashboard.
 */
export function StatCard({ label, value, change, icon: Icon, color, delay = 0 }) {
    const positive = parseFloat(change) >= 0;
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay }}
            className={`p-6 rounded-2xl border border-secondary-100 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-sm hover:shadow-lg transition-all group`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center shadow-inner`}>
                    <Icon size={22} className="text-white" />
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${positive ? 'text-green-600 bg-green-50 dark:bg-green-950/20' : 'text-red-500 bg-red-50 dark:bg-red-950/20'}`}>
                    {positive ? '+' : ''}{change}
                </span>
            </div>
            <p className="text-3xl font-black tracking-tight">{value}</p>
            <p className="text-xs text-secondary-500 font-bold uppercase tracking-widest mt-1">{label}</p>
        </motion.div>
    );
}

/**
 * AdminUserRow — a row in the admin users table.
 */
export function AdminUserRow({ user, onToggleStatus, onDelete }) {
    return (
        <tr className="border-b border-secondary-100 dark:border-secondary-800 hover:bg-secondary-50 dark:hover:bg-secondary-800/30 transition-colors">
            <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                    <img src={user.avatar} className="w-9 h-9 rounded-xl object-cover" alt="" />
                    <div>
                        <p className="text-sm font-bold">{user.name}</p>
                        <p className="text-xs text-secondary-400">@{user.username}</p>
                    </div>
                </div>
            </td>
            <td className="py-3 px-4 text-xs text-secondary-500">{user.email}</td>
            <td className="py-3 px-4">
                <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest
                    ${user.role === 'Admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-950/30' :
                        user.role === 'Moderator' ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/30' :
                            'bg-secondary-100 text-secondary-600 dark:bg-secondary-800'}`}>
                    {user.role}
                </span>
            </td>
            <td className="py-3 px-4">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg flex w-fit items-center gap-1
                    ${user.active !== false ? 'bg-green-50 text-green-600 dark:bg-green-950/20' : 'bg-red-50 text-red-500 dark:bg-red-950/20'}`}>
                    {user.active !== false ? <><CheckCircle size={11} /> Active</> : <><XCircle size={11} /> Suspended</>}
                </span>
            </td>
            <td className="py-3 px-4">
                <div className="flex gap-2">
                    <button
                        onClick={() => onToggleStatus(user.id)}
                        className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-secondary-100 dark:bg-secondary-800 hover:bg-primary-100 hover:text-primary-700 dark:hover:bg-primary-950/20 transition-all"
                    >
                        {user.active !== false ? 'Suspend' : 'Restore'}
                    </button>
                </div>
            </td>
        </tr>
    );
}

/**
 * ActivityFeed — shows a live activity log in admin panel.
 */
export function ActivityFeed({ items }) {
    return (
        <div className="space-y-3">
            {items.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                    <div className={`w-8 h-8 rounded-lg ${item.color || 'bg-secondary-100'} flex items-center justify-center text-white shrink-0`}>
                        <Activity size={14} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold">{item.message}</p>
                        <p className="text-xs text-secondary-400 mt-0.5">{item.time}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
