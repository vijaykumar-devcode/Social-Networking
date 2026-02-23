import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import EmojiPickerReact, { Theme, SuggestionMode } from 'emoji-picker-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * EmojiPickerPortal — renders the picker at document.body level
 * so overflow:hidden on parent cards never clips it.
 *
 * Usage:
 *   <EmojiPickerTrigger onEmojiSelect={fn}>
 *     <button>😊</button>
 *   </EmojiPickerTrigger>
 */
export default function EmojiPicker({ onEmojiSelect, triggerRef, isOpen, onClose }) {
    const [isDark, setIsDark] = useState(
        document.documentElement.classList.contains('dark')
    );
    const [position, setPosition] = useState({ top: 0, left: 0, placement: 'above' });
    const pickerRef = useRef(null);

    // Track dark mode
    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'));
        });
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });
        return () => observer.disconnect();
    }, []);

    // Calculate best position near the trigger button
    useEffect(() => {
        if (!isOpen || !triggerRef?.current) return;

        const rect = triggerRef.current.getBoundingClientRect();
        const pickerH = 450;
        const pickerW = 350;
        const viewportH = window.innerHeight;
        const viewportW = window.innerWidth;

        // Decide above or below
        const spaceBelow = viewportH - rect.bottom;
        const spaceAbove = rect.top;
        const placement = spaceBelow >= pickerH || spaceBelow >= spaceAbove ? 'below' : 'above';

        let top = placement === 'below' ? rect.bottom + 8 : rect.top - pickerH - 8;
        let left = rect.left;

        // Clamp horizontally so picker doesn't go off screen
        if (left + pickerW > viewportW - 8) {
            left = viewportW - pickerW - 8;
        }
        if (left < 8) left = 8;

        // Clamp vertically
        if (top < 8) top = 8;
        if (top + pickerH > viewportH - 8) top = viewportH - pickerH - 8;

        setPosition({ top, left, placement });
    }, [isOpen, triggerRef]);

    const handleEmojiClick = useCallback((emojiData) => {
        onEmojiSelect(emojiData.emoji);
        onClose();
    }, [onEmojiSelect, onClose]);

    if (!isOpen) return null;

    return createPortal(
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-[9998]"
                onClick={onClose}
            />
            {/* Picker */}
            <AnimatePresence>
                <motion.div
                    ref={pickerRef}
                    initial={{ opacity: 0, scale: 0.92, y: position.placement === 'above' ? 10 : -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    style={{ top: position.top, left: position.left }}
                    className="fixed z-[9999] rounded-2xl overflow-hidden shadow-2xl border border-secondary-200 dark:border-secondary-700"
                >
                    <EmojiPickerReact
                        onEmojiClick={handleEmojiClick}
                        theme={isDark ? Theme.DARK : Theme.LIGHT}
                        lazyLoadEmojis={true}
                        searchPlaceholder="Search emojis..."
                        width={350}
                        height={450}
                        suggestedEmojisMode={SuggestionMode.RECENT}
                        previewConfig={{
                            showPreview: true,
                            defaultCaption: "Pick your vibe ✨",
                            defaultEmoji: "1f60a",
                        }}
                    />
                </motion.div>
            </AnimatePresence>
        </>,
        document.body
    );
}
