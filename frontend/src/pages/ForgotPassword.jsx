import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, KeyRound } from 'lucide-react';
import { Button, Input, Card, Logo } from '../components/ui';
import { toast } from 'react-hot-toast';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) {
            toast.error('Please enter your email address');
            return;
        }
        setLoading(true);
        try {
            await api.requestPasswordReset(email.trim());
            setSubmitted(true);
            toast.success('Reset email sent!', {
                icon: '📧',
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
        } catch (error) {
            toast.error(error.message || 'Something went wrong. Please try again.', {
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-950 via-secondary-900 to-primary-950 px-4">
            {/* Background Glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative w-full max-w-md"
            >
                <Card className="w-full p-8 md:p-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-2 text-xs font-bold text-secondary-400 hover:text-white transition-colors mb-8 uppercase tracking-widest"
                    >
                        <ArrowLeft size={14} />
                        Back to Login
                    </Link>

                    <AnimatePresence mode="wait">
                        {!submitted ? (
                            <motion.div
                                key="form"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="mb-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <Logo size={40} showText={true} textSize="1.1rem" lightText={true} />
                                    </div>
                                    <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary-500/30">
                                        <Mail size={28} className="text-white" />
                                    </div>
                                    <h1 className="text-3xl font-black text-white uppercase tracking-tight italic">Forgot Password?</h1>
                                    <p className="text-secondary-400 text-sm font-medium mt-2">
                                        Enter your registered email and we'll send you a password reset link.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-xs font-bold text-secondary-400 uppercase tracking-widest mb-2">
                                            Email Address
                                        </label>
                                        <Input
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="h-12 bg-white/5 border-white/10 text-white placeholder:text-secondary-600 focus-visible:ring-primary-500 focus-visible:border-primary-500 rounded-xl"
                                            required
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full h-12 rounded-xl font-black italic text-sm shadow-xl shadow-primary-500/20 mt-2"
                                    >
                                        {loading ? (
                                            <span className="flex items-center gap-2">
                                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Sending...
                                            </span>
                                        ) : 'SEND RESET EMAIL'}
                                    </Button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="py-4 text-center"
                            >
                                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle size={40} className="text-green-400" />
                                </div>
                                <h2 className="text-2xl font-black text-white uppercase italic mb-3">Check Your Email!</h2>
                                <p className="text-secondary-400 text-sm leading-relaxed mb-2">
                                    We've sent a password reset link to:
                                </p>
                                <p className="text-primary-400 font-bold mb-6">{email}</p>

                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 text-left">
                                    <div className="flex items-center gap-2 mb-2">
                                        <KeyRound size={14} className="text-primary-400" />
                                        <span className="text-xs font-bold text-secondary-300 uppercase tracking-widest">What to do next</span>
                                    </div>
                                    <ol className="text-xs text-secondary-400 space-y-1.5 list-decimal list-inside leading-relaxed">
                                        <li>Open the email from SocialHub</li>
                                        <li>Copy the 6-character reset token</li>
                                        <li>Click the reset link or go to Reset Password</li>
                                        <li>Enter the token and your new password</li>
                                    </ol>
                                </div>

                                <Link to="/reset-password" className="block mb-4">
                                    <Button className="w-full h-12 rounded-xl font-black italic text-sm shadow-xl shadow-primary-500/20">
                                        GO TO RESET PASSWORD →
                                    </Button>
                                </Link>

                                <button
                                    onClick={() => setSubmitted(false)}
                                    className="text-secondary-500 hover:text-secondary-300 text-xs font-bold uppercase tracking-widest transition-colors"
                                >
                                    Didn't receive it? Try again
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p className="text-center text-secondary-500 text-xs mt-8">
                        Remember your password?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-bold">
                            Sign in
                        </Link>
                    </p>
                </Card>
            </motion.div>
        </div>
    );
}
