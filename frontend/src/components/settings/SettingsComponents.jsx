import React, { useState } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { Card } from '../ui';

/**
 * ThemeToggle — three-way radio: Light / Dark / System.
 */
export function ThemeToggle({ current, onChange }) {
    const options = [
        { value: 'light', label: 'Light', icon: Sun },
        { value: 'dark', label: 'Dark', icon: Moon },
        { value: 'system', label: 'System', icon: Monitor },
    ];
    return (
        <div className="flex gap-3">
            {options.map(opt => {
                const Icon = opt.icon;
                const active = current === opt.value;
                return (
                    <button
                        key={opt.value}
                        onClick={() => onChange(opt.value)}
                        className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all
                            ${active
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/20 text-primary-600'
                                : 'border-secondary-200 dark:border-secondary-700 text-secondary-400 hover:border-primary-300'
                            }`}
                    >
                        <Icon size={22} />
                        <span className="text-xs font-bold">{opt.label}</span>
                        {active && <Check size={14} className="text-primary-500" />}
                    </button>
                );
            })}
        </div>
    );
}

/**
 * SettingRow — a standard settings row with label, description, and right-side control.
 */
export function SettingRow({ label, description, children }) {
    return (
        <div className="flex items-center justify-between py-4 border-b border-secondary-100 dark:border-secondary-800 last:border-0 gap-4">
            <div className="min-w-0">
                <p className="text-sm font-bold">{label}</p>
                {description && <p className="text-xs text-secondary-400 mt-0.5">{description}</p>}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    );
}

/**
 * Toggle — a stylish boolean switch.
 */
export function Toggle({ enabled, onChange, label }) {
    return (
        <button
            role="switch"
            aria-checked={enabled}
            aria-label={label}
            onClick={() => onChange(!enabled)}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                ${enabled ? 'bg-primary-500' : 'bg-secondary-300 dark:bg-secondary-600'}`}
        >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${enabled ? 'translate-x-6' : 'translate-x-0'}`} />
        </button>
    );
}

/**
 * DangerZone — the danger zone section in settings (delete account etc).
 */
export function DangerZone({ onDeleteAccount }) {
    const [confirm, setConfirm] = useState(false);
    return (
        <Card className="p-6 border-2 border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-950/10 rounded-2xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-red-600 mb-4">⚠ Danger Zone</h3>
            <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                Deleting your account is permanent and cannot be undone. All your posts, messages, and data will be erased.
            </p>
            {!confirm ? (
                <button
                    onClick={() => setConfirm(true)}
                    className="text-sm font-bold text-red-600 border-2 border-red-300 dark:border-red-800 px-5 py-2.5 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                >
                    Delete my account
                </button>
            ) : (
                <div className="space-y-3">
                    <p className="text-sm font-bold text-red-600">Are you absolutely sure?</p>
                    <div className="flex gap-3">
                        <button
                            onClick={onDeleteAccount}
                            className="text-sm font-bold text-white bg-red-600 px-5 py-2.5 rounded-xl hover:bg-red-700 transition-all"
                        >
                            Yes, delete permanently
                        </button>
                        <button
                            onClick={() => setConfirm(false)}
                            className="text-sm font-bold px-5 py-2.5 rounded-xl bg-secondary-100 dark:bg-secondary-800 hover:bg-secondary-200 dark:hover:bg-secondary-700 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </Card>
    );
}
