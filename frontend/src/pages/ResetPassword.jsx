import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Button, Input, Card, Logo } from '../components/ui';
import { toast } from 'react-hot-toast';
import { api } from '../utils/api';
import { isStrongPassword } from '../utils/security';
import { motion } from 'framer-motion';

export default function ResetPassword() {
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const navigate = useNavigate();

    // Password strength
    const pwStrength = isStrongPassword(password);
    const strengthScore = 5 - pwStrength.errors.length;
    const strengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strengthScore];
    const strengthColor = [
        '', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'
    ][strengthScore];

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token.trim()) {
            toast.error('Please enter your reset token.');
            return;
        }
        if (!pwStrength.valid) {
            toast.error(`Weak password. Missing: ${pwStrength.errors.join(', ')}`, { duration: 4000 });
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            await api.resetPassword(token.trim(), password);
            setDone(true);
            toast.success('Password reset successfully!', {
                icon: '🔐',
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            setTimeout(() => navigate('/login'), 3000);
        } catch (error) {
            toast.error(error.message || 'Failed to reset password. Please try again.', {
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
                <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative w-full max-w-md"
            >
                <Card className="w-full p-8 md:p-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
                    <Link
                        to="/forgot-password"
                        className="inline-flex items-center gap-2 text-xs font-bold text-secondary-400 hover:text-white transition-colors mb-8 uppercase tracking-widest"
                    >
                        <ArrowLeft size={14} />
                        Back
                    </Link>

                    {!done ? (
                        <>
                            <div className="mb-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Logo size={40} showText={true} textSize="1.1rem" lightText={true} />
                                </div>
                                <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary-500/30">
                                    <KeyRound size={28} className="text-white" />
                                </div>
                                <h1 className="text-3xl font-black text-white uppercase tracking-tight italic">Reset Password</h1>
                                <p className="text-secondary-400 text-sm font-medium mt-2">
                                    Enter the token from the previous step and choose a new password.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Token Input */}
                                <div>
                                    <label className="block text-xs font-bold text-secondary-400 uppercase tracking-widest mb-2">
                                        Reset Token
                                    </label>
                                    <Input
                                        type="text"
                                        placeholder="e.g. AB12CD"
                                        value={token}
                                        onChange={(e) => setToken(e.target.value.toUpperCase())}
                                        maxLength={6}
                                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-secondary-600 focus-visible:ring-primary-500 focus-visible:border-primary-500 rounded-xl font-mono text-lg tracking-widest uppercase"
                                        required
                                    />
                                    <p className="text-xs text-secondary-500 mt-1.5">
                                        6-character code from the Forgot Password page
                                    </p>
                                </div>

                                {/* New Password */}
                                <div>
                                    <label className="block text-xs font-bold text-secondary-400 uppercase tracking-widest mb-2">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="h-12 bg-white/5 border-white/10 text-white placeholder:text-secondary-600 focus-visible:ring-primary-500 focus-visible:border-primary-500 rounded-xl pr-12"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {password && (
                                        <div className="mt-2 space-y-1.5">
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5].map(i => (
                                                    <div
                                                        key={i}
                                                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strengthScore ? strengthColor : 'bg-white/10'
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                            <p className={`text-xs font-bold ${strengthScore <= 2 ? 'text-red-400' :
                                                strengthScore === 3 ? 'text-yellow-400' :
                                                    strengthScore === 4 ? 'text-blue-400' : 'text-green-400'
                                                }`}>
                                                {strengthLabel}
                                                {pwStrength.errors.length > 0 && (
                                                    <span className="text-secondary-400 font-normal ml-1">
                                                        — need: {pwStrength.errors[0]}
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-xs font-bold text-secondary-400 uppercase tracking-widest mb-2">
                                        Confirm Password
                                    </label>
                                    <div className="relative">
                                        <Input
                                            type={showConfirm ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className={`h-12 bg-white/5 border-white/10 text-white placeholder:text-secondary-600 focus-visible:ring-primary-500 focus-visible:border-primary-500 rounded-xl pr-12 ${confirmPassword && password !== confirmPassword
                                                ? 'border-red-500/50'
                                                : confirmPassword && password === confirmPassword
                                                    ? 'border-green-500/50'
                                                    : ''
                                                }`}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-white transition-colors"
                                        >
                                            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {confirmPassword && password !== confirmPassword && (
                                        <p className="text-xs text-red-400 mt-1.5">Passwords do not match</p>
                                    )}
                                    {confirmPassword && password === confirmPassword && (
                                        <p className="text-xs text-green-400 mt-1.5">✓ Passwords match</p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-12 rounded-xl font-black italic text-sm shadow-xl shadow-primary-500/20 mt-2"
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Resetting...
                                        </span>
                                    ) : 'RESET PASSWORD'}
                                </Button>
                            </form>
                        </>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4 }}
                            className="text-center py-8"
                        >
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShieldCheck size={40} className="text-green-400" />
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase italic mb-3">Password Reset!</h2>
                            <p className="text-secondary-400 text-sm font-medium mb-2">
                                Your password has been updated successfully.
                            </p>
                            <p className="text-secondary-500 text-xs mb-8">
                                Redirecting you to login in a moment...
                            </p>
                            <Link to="/login">
                                <Button className="w-full h-12 rounded-xl font-black italic text-sm shadow-xl shadow-primary-500/20">
                                    GO TO LOGIN
                                </Button>
                            </Link>
                        </motion.div>
                    )}

                    <p className="text-center text-secondary-500 text-xs mt-8">
                        Don't have a token?{' '}
                        <Link to="/forgot-password" className="text-primary-400 hover:text-primary-300 font-bold">
                            Request one
                        </Link>
                    </p>
                </Card>
            </motion.div>
        </div>
    );
}
