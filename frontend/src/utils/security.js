/**
 * security.js — Client-side security utilities for SocialHub
 *
 * Covers:
 *  1. XSS Prevention  (sanitizeInput, sanitizeHTML)
 *  2. Input Validation (isValidEmail, isStrongPassword, isValidUsername)
 *  3. Rate Limiting    (RateLimiter class)
 *  4. Content Security (sanitizePostContent, flagSuspiciousContent)
 *  5. Session Security (sessionCheck, expireSession)
 */

// ─────────────────────────────────────────────
// 1. XSS Prevention
// ─────────────────────────────────────────────

/**
 * Strip all HTML tags and dangerous characters from user input.
 * Use this before storing any text that originated from form inputs.
 */
export function sanitizeInput(raw) {
    if (typeof raw !== 'string') return '';
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;')
        // Remove script-like patterns even after escaping attempts
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .trim();
}

/**
 * For display purposes — strip dangerous tags but allow safe formatting.
 * Uses DOMParser (browser-native, no external deps).
 */
export function sanitizeHTML(html) {
    if (typeof html !== 'string') return '';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    // Remove all script, iframe, object, embed tags
    ['script', 'iframe', 'object', 'embed', 'form', 'input', 'button'].forEach(tag => {
        doc.querySelectorAll(tag).forEach(el => el.remove());
    });
    // Remove all on* event handlers from remaining elements
    doc.querySelectorAll('*').forEach(el => {
        Array.from(el.attributes).forEach(attr => {
            if (/^on/i.test(attr.name) || /javascript:/i.test(attr.value)) {
                el.removeAttribute(attr.name);
            }
        });
    });
    return doc.body.innerHTML;
}

// ─────────────────────────────────────────────
// 2. Input Validation
// ─────────────────────────────────────────────

export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase().trim());
}

export function isStrongPassword(password) {
    const errors = [];
    if (password.length < 8) errors.push('At least 8 characters');
    if (!/[A-Z]/.test(password)) errors.push('One uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('One lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('One number');
    if (!/[^A-Za-z0-9]/.test(password)) errors.push('One special character (!@#$...)');
    return { valid: errors.length === 0, errors };
}

export function isValidUsername(username) {
    // 3-20 chars, alphanumeric + underscore, no spaces
    return /^[a-z0-9_]{3,20}$/.test(username);
}

export function validatePostContent(content) {
    const errors = [];
    if (!content?.trim()) errors.push('Post cannot be empty');
    if (content?.length > 2000) errors.push('Post exceeds 2000 character limit');
    return { valid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// 3. Rate Limiting
// ─────────────────────────────────────────────

/**
 * RateLimiter — prevents abuse of actions like posting, liking, or login attempts.
 *
 * @example
 *   const loginLimiter = new RateLimiter('login', 5, 60_000); // 5 attempts per minute
 *   if (!loginLimiter.allow('user@email.com')) {
 *       toast.error('Too many attempts. Try again in a minute.');
 *   }
 */
export class RateLimiter {
    constructor(actionKey, maxAttempts = 5, windowMs = 60_000) {
        this.actionKey = `rl_${actionKey}`;
        this.maxAttempts = maxAttempts;
        this.windowMs = windowMs;
    }

    _getRecord() {
        try {
            return JSON.parse(localStorage.getItem(this.actionKey)) || { count: 0, firstAttempt: Date.now() };
        } catch {
            return { count: 0, firstAttempt: Date.now() };
        }
    }

    _save(record) {
        localStorage.setItem(this.actionKey, JSON.stringify(record));
    }

    allow(identifier = 'global') {
        const key = `${this.actionKey}_${identifier}`;
        let record;
        try {
            record = JSON.parse(localStorage.getItem(key)) || { count: 0, firstAttempt: Date.now() };
        } catch {
            record = { count: 0, firstAttempt: Date.now() };
        }

        const now = Date.now();
        if (now - record.firstAttempt > this.windowMs) {
            // Window expired — reset
            record = { count: 1, firstAttempt: now };
            localStorage.setItem(key, JSON.stringify(record));
            return true;
        }

        if (record.count >= this.maxAttempts) return false;

        record.count += 1;
        localStorage.setItem(key, JSON.stringify(record));
        return true;
    }

    reset(identifier = 'global') {
        localStorage.removeItem(`${this.actionKey}_${identifier}`);
    }

    getRemainingMs(identifier = 'global') {
        const key = `${this.actionKey}_${identifier}`;
        try {
            const record = JSON.parse(localStorage.getItem(key));
            if (!record) return 0;
            const elapsed = Date.now() - record.firstAttempt;
            return Math.max(0, this.windowMs - elapsed);
        } catch {
            return 0;
        }
    }
}

// Pre-built limiters for common actions
export const loginRateLimiter = new RateLimiter('login', 5, 60_000);         // 5 login attempts/min
export const postRateLimiter = new RateLimiter('create_post', 3, 30_000);    // 3 posts per 30s
export const commentRateLimiter = new RateLimiter('comment', 10, 60_000);    // 10 comments/min
export const likeRateLimiter = new RateLimiter('like', 30, 60_000);          // 30 likes/min

// ─────────────────────────────────────────────
// 4. Content Security
// ─────────────────────────────────────────────

const SUSPICIOUS_PATTERNS = [
    /<script/i, /javascript:/i, /data:text\/html/i,
    /vbscript:/i, /on\w+\s*=/i, /document\./i, /window\./i,
];

const SPAM_KEYWORDS = [
    'click here', 'buy now', 'free money', '100% free', 'limited time offer',
    'make money fast', 'work from home', 'guaranteed', 'act now',
];

/**
 * Checks if content looks like XSS or span and returns flags.
 */
export function flagSuspiciousContent(content) {
    const flags = [];
    const lower = content.toLowerCase();

    SUSPICIOUS_PATTERNS.forEach(pattern => {
        if (pattern.test(content)) flags.push('suspicious_code');
    });

    SPAM_KEYWORDS.forEach(kw => {
        if (lower.includes(kw)) flags.push('potential_spam');
    });

    // Check for excessive URLs
    const urlCount = (content.match(/https?:\/\//gi) || []).length;
    if (urlCount > 3) flags.push('excessive_links');

    return { safe: flags.length === 0, flags: [...new Set(flags)] };
}

/**
 * Sanitize post content before saving — strips XSS, limits length.
 */
export function sanitizePostContent(content) {
    if (typeof content !== 'string') return '';
    return sanitizeInput(content).slice(0, 2000);
}

// ─────────────────────────────────────────────
// 5. Session Security
// ─────────────────────────────────────────────

const SESSION_TIMEOUT_MS = 12 * 60 * 60 * 1000; // 12 hours

export function touchSession() {
    localStorage.setItem('session_start', Date.now().toString());
}

export function isSessionExpired() {
    const start = parseInt(localStorage.getItem('session_start') || '0', 10);
    if (!start) return false; // No session tracking = not expired
    return Date.now() - start > SESSION_TIMEOUT_MS;
}

export function expireSession() {
    localStorage.removeItem('session_start');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

/**
 * Generates a simple CSRF-like fingerprint token for form submissions.
 * In production this would be a server-issued token.
 */
export function generateFormToken() {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function verifyFormToken(token, stored) {
    return typeof token === 'string' && token === stored && token.length === 32;
}
