import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
    Users,
    MessageSquare,
    ShieldAlert,
    BarChart3,
    Trash2,
    UserMinus,
    CheckCircle2,
    AlertCircle,
    MoreVertical,
    Search,
    Filter,
    ArrowUpRight,
    ArrowDownRight,
    Activity
} from 'lucide-react';
import { Card, Button, Input } from '../components/ui';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const activityData = [
    { name: 'Mon', active: 4000, posts: 2400 },
    { name: 'Tue', active: 3000, posts: 1398 },
    { name: 'Wed', active: 5000, posts: 9800 },
    { name: 'Thu', active: 2780, posts: 3908 },
    { name: 'Fri', active: 6890, posts: 4800 },
    { name: 'Sat', active: 2390, posts: 3800 },
    { name: 'Sun', active: 7490, posts: 4300 },
];

export default function AdminDashboard() {
    const { user: currentUser } = useSelector(state => state.auth);
    const [reports, setReports] = useState([
        { id: '1', type: 'Hate speech', target: 'Post #8472', time: '14m ago', status: 'pending' },
        { id: '2', type: 'Spam', target: 'User @spambot', time: '28m ago', status: 'pending' },
        { id: '3', type: 'Harassment', target: 'Comment #12', time: '1h ago', status: 'pending' },
    ]);

    const [users, setUsers] = useState([
        { id: 'u1', name: 'John Doe', email: 'john@example.com', status: 'Active', date: 'Feb 12, 2024', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John' },
        { id: 'u2', name: 'Jane Smith', email: 'jane@example.com', status: 'Banned', date: 'Jan 05, 2024', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane' },
        { id: 'u3', name: 'Alice Johnson', email: 'alice@example.com', status: 'Active', date: 'Dec 22, 2023', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice' },
        { id: 'u4', name: 'Bob Wilson', email: 'bob@example.com', status: 'Active', date: 'Mar 01, 2024', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob' },
    ]);

    const handleDismissReport = (id) => {
        setReports(prev => prev.filter(r => r.id !== id));
        toast.success('Report dismissed');
    };

    const handleActionOnReport = (id, action) => {
        setReports(prev => prev.filter(r => r.id !== id));
        toast.error(`${action} action taken`);
    };

    const toggleUserStatus = (id) => {
        setUsers(prev => prev.map(u => {
            if (u.id === id) {
                const newStatus = u.status === 'Active' ? 'Banned' : 'Active';
                toast.success(`User ${u.name} is now ${newStatus}`);
                return { ...u, status: newStatus };
            }
            return u;
        }));
    };

    const stats = [
        { label: 'Total Users', value: '12,450', change: '+12%', up: true, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Total Posts', value: '45,670', change: '+5%', up: true, icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Reports', value: reports.length, change: '-4%', up: false, icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'Active Now', value: '1,204', change: '+22%', up: true, icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10' },
    ];

    return (
        <div className="max-w-6xl mx-auto py-8 px-2 lg:px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-sm text-muted font-normal mt-1">Real-time Platform Oversight</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-2xl h-11 font-bold border-2">Logs</Button>
                    <Button className="rounded-2xl h-11 px-8 font-bold shadow-xl shadow-primary-500/20">System Status</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {stats.map((stat, i) => (
                    <Card key={i} className="p-6 border-none shadow-xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl group hover:-translate-y-1 transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-14 h-14 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                <stat.icon size={28} />
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-black px-2 py-1 rounded-xl ${stat.up ? 'bg-green-100 text-green-600 dark:bg-green-950/30' : 'bg-red-100 text-red-600 dark:bg-red-950/30'}`}>
                                {stat.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                {stat.change}
                            </div>
                        </div>
                        <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-none">{stat.label}</p>
                        <h3 className="text-3xl font-bold mt-2 tabular-nums">{stat.value}</h3>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 p-8 border-none shadow-xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl overflow-hidden relative">
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <div>
                            <h3 className="text-xl font-bold tracking-tight">Traffic Breakdown</h3>
                            <p className="text-xs text-muted font-medium">User activity vs Content creation</p>
                        </div>
                        <select className="bg-white/50 dark:bg-secondary-950/50 border-2 border-secondary-100 dark:border-secondary-800 text-[10px] font-black uppercase tracking-wider rounded-xl px-4 py-2 focus:outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="h-80 w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activityData}>
                                <defs>
                                    <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.1} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.5)', backgroundColor: '#0f172a', color: '#fff' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}
                                />
                                <Area type="monotone" dataKey="active" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorActive)" />
                                <Area type="monotone" dataKey="posts" stroke="#8b5cf6" strokeWidth={4} fill="none" strokeDasharray="8 8" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-8 border-none shadow-xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl">
                    <h3 className="text-xl font-bold tracking-tight mb-8">Security Alerts</h3>
                    <div className="space-y-6">
                        <AnimatePresence mode="popLayout">
                            {reports.length > 0 ? reports.map(report => (
                                <motion.div
                                    key={report.id}
                                    layout
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="flex gap-4 group bg-secondary-50/50 dark:bg-secondary-950/30 p-4 rounded-xl relative"
                                >
                                    <div className="w-12 h-12 shrink-0 rounded-xl bg-red-100 dark:bg-red-500/10 text-red-500 flex items-center justify-center">
                                        <AlertCircle size={24} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-red-500 mb-1">{report.type}</p>
                                        <p className="text-sm font-bold truncate">{report.target}</p>
                                        <p className="text-[10px] text-muted font-bold">{report.time}</p>
                                        <div className="flex gap-2 mt-4">
                                            <button
                                                onClick={() => handleActionOnReport(report.id, 'Delete')}
                                                className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-bold tracking-widest rounded-lg hover:bg-red-700 transition-colors"
                                            >
                                                EXECUTE
                                            </button>
                                            <button
                                                onClick={() => handleDismissReport(report.id)}
                                                className="px-3 py-1.5 bg-secondary-200 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-300 text-[10px] font-bold tracking-widest rounded-lg hover:bg-secondary-300 transition-colors"
                                            >
                                                DISMISS
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )) : (
                                <div className="text-center py-10">
                                    <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <p className="text-sm font-bold text-secondary-500 tracking-widest">All systems clear</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </Card>
            </div >

            <div className="mt-12">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold tracking-tight">Active Inhabitants</h3>
                    <div className="relative w-full max-w-xs">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400" size={18} />
                        <Input className="pl-12 h-11 rounded-xl bg-white dark:bg-secondary-900 border-none shadow-lg" placeholder="Search by name or email..." />
                    </div>
                </div>

                <Card className="overflow-hidden border-none shadow-2xl dark:bg-secondary-900/50 backdrop-blur-sm rounded-xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-secondary-50/50 dark:bg-secondary-950/50">
                                <tr>
                                    <th className="px-8 py-5 text-xs font-bold text-muted">Identity</th>
                                    <th className="px-8 py-5 text-xs font-bold text-muted">Status</th>
                                    <th className="px-8 py-5 text-xs font-bold text-muted">Inception</th>
                                    <th className="px-8 py-5 text-xs font-bold text-muted text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-800">
                                {users.map((u) => (
                                    <motion.tr
                                        key={u.id}
                                        layout
                                        className="hover:bg-primary-500/5 transition-colors group"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <img src={u.avatar} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-transparent group-hover:ring-primary-500/20 transition-all" alt="" />
                                                <div>
                                                    <p className="text-sm font-bold tracking-tight">{u.name}</p>
                                                    <p className="text-xs text-muted font-medium">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <button
                                                onClick={() => toggleUserStatus(u.id)}
                                                className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all
                                                    ${u.status === 'Active'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-500 hover:bg-red-500 hover:text-white'
                                                        : 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-500 hover:bg-green-500 hover:text-white'
                                                    }
                                                `}
                                            >
                                                {u.status}
                                            </button>
                                        </td>
                                        <td className="px-8 py-6 text-xs text-secondary-500 font-black uppercase tracking-tighter">{u.date}</td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-end gap-1">
                                                <button className="p-3 text-secondary-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                                                    <Trash2 size={20} />
                                                </button>
                                                <button className="p-3 text-secondary-400 hover:text-secondary-900 dark:hover:text-white rounded-xl hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-all">
                                                    <MoreVertical size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div >
    );
}
