import React from 'react';

/**
 * SocialHub Logo — Logo 3 style (circle with 5 colorful people silhouettes).
 *
 * Props:
 *   size       — icon diameter in px              (default 40)
 *   showText   — show "SocialHub" wordmark         (default true)
 *   textSize   — CSS font-size for wordmark        (default '1.25rem')
 *   lightText  — force white wordmark text         (default false)
 *                Pass true on always-dark pages (ForgotPassword, ResetPassword, etc.)
 *   className  — extra wrapper class
 */
export default function Logo({ size = 40, showText = true, textSize = '1.25rem', lightText = false, className = '' }) {
    // On always-dark (glass/gradient) pages → white text.
    // On light pages → dark text that automatically flips for dark mode.
    const wordmarkClass = lightText
        ? 'text-white'
        : 'text-gray-900 dark:text-white';

    return (
        <div
            className={`flex items-center gap-3 select-none ${className}`}
            style={{ lineHeight: 1 }}
        >
            {/* ── Icon: circle badge with 5 colorful people ─────────────── */}
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 100"
                width={size}
                height={size}
                fill="none"
                aria-label="SocialHub logo icon"
                role="img"
                style={{ flexShrink: 0 }}
            >
                <defs>
                    <clipPath id="sh-people-clip">
                        <circle cx="50" cy="50" r="42" />
                    </clipPath>
                </defs>

                {/* White background */}
                <circle cx="50" cy="50" r="46" fill="white" />

                {/* ── 5 coloured people silhouettes ── */}
                <g clipPath="url(#sh-people-clip)">
                    {/* ① Top-centre — Blue (largest, focal point) */}
                    <circle cx="50" cy="26" r="9.5" fill="#2196F3" />
                    <path d="M31 52 Q31 38 50 38 Q69 38 69 52 Z" fill="#2196F3" />

                    {/* ② Upper-left — Orange */}
                    <circle cx="27" cy="37" r="7.5" fill="#FB8C00" />
                    <path d="M11 60 Q11 48 27 48 Q43 48 43 60 Z" fill="#FB8C00" />

                    {/* ③ Upper-right — Hot pink / magenta */}
                    <circle cx="73" cy="37" r="7.5" fill="#E91E8B" />
                    <path d="M57 60 Q57 48 73 48 Q89 48 89 60 Z" fill="#E91E8B" />

                    {/* ④ Lower-left — Teal / emerald */}
                    <circle cx="32" cy="60" r="7.5" fill="#00BFA5" />
                    <path d="M16 84 Q16 72 32 72 Q48 72 48 84 Z" fill="#00BFA5" />

                    {/* ⑤ Lower-right — Coral pink */}
                    <circle cx="68" cy="60" r="7.5" fill="#EC407A" />
                    <path d="M52 84 Q52 72 68 72 Q84 72 84 84 Z" fill="#EC407A" />
                </g>

                {/* Dark navy border ring (on top) */}
                <circle cx="50" cy="50" r="44.5" fill="none" stroke="#1B2B4B" strokeWidth="5" />
            </svg>

            {/* ── Wordmark ─────────────────────────────────────────────── */}
            {showText && (
                <span
                    className={`font-extrabold tracking-tight ${wordmarkClass}`}
                    style={{ fontSize: textSize, letterSpacing: '-0.02em' }}
                >
                    SocialHub
                </span>
            )}
        </div>
    );
}
