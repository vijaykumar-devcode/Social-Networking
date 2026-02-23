import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice';
import { api } from '../utils/api';
import { Button, Input, Card, Logo } from '../components/ui';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { loginRateLimiter, sanitizeInput, isValidEmail, touchSession } from '../utils/security';
import { ShieldAlert } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('john@example.com');
    const [password, setPassword] = useState('Password@1');
    const { loading } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanEmail = sanitizeInput(email).toLowerCase();

        // Validate email format
        if (!isValidEmail(cleanEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }

        // Rate limit — max 5 login attempts per minute
        if (!loginRateLimiter.allow(cleanEmail)) {
            const wait = Math.ceil(loginRateLimiter.getRemainingMs(cleanEmail) / 1000);
            toast.error(`Too many login attempts. Please wait ${wait}s and try again.`, {
                icon: '🔒',
                duration: 4000,
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            return;
        }

        dispatch(loginStart());
        try {
            const data = await api.login(cleanEmail, password);
            dispatch(loginSuccess(data));
            loginRateLimiter.reset(cleanEmail);
            touchSession();
            toast.success('Successfully logged in!', {
                icon: '✅',
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            const from = location.state?.from?.pathname || '/';
            navigate(from, { replace: true });
        } catch (error) {
            dispatch(loginFailure(error.message));
            toast.error('Invalid email or password', {
                icon: '❌',
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
            >
                <Card className="p-8 shadow-2xl border-none glass dark:glass">
                    <div className="text-center mb-10">
                        <div className="flex justify-center mb-5">
                            <Logo size={64} showText={false} />
                        </div>
                        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">Welcome Back</h1>
                        <p className="text-secondary-500">Sign in to stay connected with your circle.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Email Address</label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="bg-white/50 dark:bg-black/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Password</label>
                                <Link to="/forgot-password" size="sm" className="text-sm text-primary-600 hover:underline">Forgot?</Link>
                            </div>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="bg-white/50 dark:bg-black/20"
                            />
                        </div>
                        <Button type="submit" className="w-full h-12 text-lg shadow-lg shadow-primary-500/20" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-secondary-500 text-sm">
                            Don't have an account?{' '}
                            <Link to="/signup" className="text-primary-600 font-bold hover:underline">Create one</Link>
                        </p>
                    </div>

                    {/* Demo credentials hint */}
                    <div className="mt-6 p-4 bg-primary-500/10 border border-primary-500/20 rounded-2xl">
                        <p className="text-xs font-bold text-primary-400 uppercase tracking-widest mb-2">🔑 Demo Accounts</p>
                        <div className="space-y-1">
                            {[
                                { email: 'john@example.com', pw: 'Password@1', role: 'Admin' },
                                { email: 'jane@example.com', pw: 'Password@2', role: 'User' },
                                { email: 'alice@example.com', pw: 'Password@3', role: 'Moderator' },
                            ].map(acc => (
                                <button
                                    key={acc.email}
                                    type="button"
                                    onClick={() => { setEmail(acc.email); setPassword(acc.pw); }}
                                    className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-primary-500/10 transition-colors group"
                                >
                                    <span className="text-xs text-secondary-400 group-hover:text-white transition-colors">
                                        <span className="font-semibold text-secondary-300">{acc.role}:</span> {acc.email}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
