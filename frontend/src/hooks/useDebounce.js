import { useState, useEffect } from 'react';

/**
 * useDebounce — delays updating value until user stops typing.
 * Great for search inputs to avoid firing on every keystroke.
 */
export function useDebounce(value, delay = 400) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
}
