import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginStart, loginSuccess, loginFailure } from '../store/slices/authSlice';
import { api } from '../utils/api';
import { Button, Input, Card, Logo } from '../components/ui';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { sanitizeInput, isValidEmail, isStrongPassword, isValidUsername, touchSession } from '../utils/security';

export default function Signup() {
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
    });
    const { loading } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    // Live password strength
    const pwStrength = isStrongPassword(formData.password);
    const strengthScore = 5 - pwStrength.errors.length;
    const strengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strengthScore];
    const strengthColor = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'][strengthScore];

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Sanitize all inputs
        const clean = {
            name: sanitizeInput(formData.name),
            username: sanitizeInput(formData.username).toLowerCase(),
            email: sanitizeInput(formData.email).toLowerCase(),
            password: formData.password, // don't sanitize passwords (special chars are intentional)
        };

        // Validate
        if (!isValidEmail(clean.email)) {
            toast.error('Please enter a valid email address');
            return;
        }
        if (!isValidUsername(clean.username)) {
            toast.error('Username must be 3-20 characters: letters, numbers, underscores only');
            return;
        }
        const { valid, errors } = isStrongPassword(clean.password);
        if (!valid) {
            toast.error(`Weak password. Missing: ${errors.join(', ')}`, { duration: 4000 });
            return;
        }

        dispatch(loginStart());
        try {
            const data = await api.signup(clean);
            dispatch(loginSuccess(data));
            touchSession();
            toast.success('Account created successfully! Welcome aboard 🎉', {
                style: { borderRadius: '14px', background: '#1e1e2e', color: '#fff' }
            });
            navigate('/');
        } catch (error) {
            dispatch(loginFailure(error.message));
            toast.error(error.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
            >
                <Card className="p-8 shadow-2xl border-none glass dark:glass">
                    <div className="text-center mb-10">
                        <div className="flex justify-center mb-5">
                            <Logo size={56} showText={false} />
                        </div>
                        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">Create Account</h1>
                        <p className="text-secondary-500">Join the community today.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Full Name</label>
                            <Input
                                name="name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Username</label>
                            <Input
                                name="username"
                                placeholder="johndoe"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Email Address</label>
                            <Input
                                name="email"
                                type="email"
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">Password</label>
                            <Input
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                            {formData.password && (
                                <div className="space-y-1.5">
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <div
                                                key={i}
                                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strengthScore ? strengthColor : 'bg-secondary-200 dark:bg-secondary-700'}`}
                                            />
                                        ))}
                                    </div>
                                    <p className={`text-xs font-bold ${strengthScore <= 2 ? 'text-red-500' :
                                        strengthScore === 3 ? 'text-yellow-500' :
                                            strengthScore === 4 ? 'text-blue-500' : 'text-green-500'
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
                        <Button type="submit" className="w-full h-12 text-lg mt-4 shadow-lg shadow-primary-500/20" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                        </Button>

                    </form>

                    <div className="mt-8 text-center text-sm">
                        <p className="text-secondary-500">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary-600 font-bold hover:underline">Sign In</Link>
                        </p>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
