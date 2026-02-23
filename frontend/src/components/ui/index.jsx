import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function Button({ className, variant = "primary", size = "md", ...props }) {
    const variants = {
        primary: "bg-primary-600 text-white hover:bg-primary-700",
        secondary: "bg-secondary-200 text-secondary-900 hover:bg-secondary-300 dark:bg-secondary-800 dark:text-white dark:hover:bg-secondary-700",
        outline: "border border-secondary-300 text-secondary-700 hover:bg-secondary-50 dark:border-secondary-700 dark:text-secondary-300 dark:hover:bg-secondary-800",
        ghost: "bg-transparent hover:bg-secondary-100 dark:hover:bg-secondary-800",
        danger: "bg-red-600 text-white hover:bg-red-700",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2",
        lg: "px-6 py-3 text-lg",
    };

    return (
        <button
            className={cn(
                "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        />
    );
}

export function Input({ className, ...props }) {
    return (
        <input
            className={cn(
                "flex h-10 w-full rounded-lg border border-secondary-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-secondary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-secondary-700 dark:bg-secondary-900 dark:ring-offset-secondary-950 dark:placeholder:text-secondary-400",
                className
            )}
            {...props}
        />
    );
}

export function Card({ className, children, ...props }) {
    return (
        <div
            className={cn(
                "rounded-lg border border-secondary-200 bg-white text-secondary-950 shadow-sm dark:border-secondary-800 dark:bg-secondary-900 dark:text-secondary-50",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function Skeleton({ className, ...props }) {
    return (
        <div
            className={cn("animate-pulse rounded-md bg-secondary-100 dark:bg-secondary-800", className)}
            {...props}
        />
    );
}
export { default as EmojiPicker } from './EmojiPicker';
export { default as Logo } from './Logo';

