import { useEffect, useRef } from 'react';

/**
 * useClickOutside — fires callback when user clicks outside the given ref element.
 * Useful for closing dropdowns, modals, etc.
 */
export function useClickOutside(ref, callback) {
    useEffect(() => {
        function handler(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                callback();
            }
        }
        document.addEventListener('mousedown', handler);
        document.addEventListener('touchstart', handler);
        return () => {
            document.removeEventListener('mousedown', handler);
            document.removeEventListener('touchstart', handler);
        };
    }, [ref, callback]);
}
