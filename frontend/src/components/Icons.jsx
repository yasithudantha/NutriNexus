// src/components/Icons.jsx
export const IconApple = ({ className = "w-5 h-5" }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M16.365 1.43a4.2 4.2 0 0 1-1.018 2.991 3.7 3.7 0 0 1-2.84 1.32 4.31 4.31 0 0 1 1.06-3.026A3.8 3.8 0 0 1 16.365 1.43Z"/>
        <path d="M20.51 17.112c-.62 1.443-1.39 2.747-2.307 3.913C17.365 22.402 16.386 23 15.4 23c-.76 0-1.577-.22-2.453-.66-.874-.44-1.69-.66-2.448-.66-.8 0-1.635.22-2.503.66-.868.44-1.62.66-2.258.66-1.044 0-2.05-.675-3.02-2.026C1.692 19.614.998 17.91.998 15.961c0-1.83.51-3.376 1.531-4.636 1.022-1.26 2.292-1.89 3.81-1.89.746 0 1.69.24 2.83.72 1.137.48 1.873.72 2.208.72.246 0 .994-.25 2.245-.75 1.208-.472 2.224-.666 3.05-.585 2.258.203 3.965 1.085 5.123 2.647-2.015 1.2-3.02 2.89-3.02 5.072 0 .64.244 1.46.735 2.46Z"/>
    </svg>
);

export const IconCalendar = ({ className = "w-5 h-5" }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
);

export const IconChart = ({ className = "w-5 h-5" }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="M3 3v18h18" />
        <path d="M7 15l4-4 3 3 5-6" />
    </svg>
);

export const IconDocumentHeart = ({ className = "w-5 h-5" }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M12 18s-3-2-3-4a2 2 0 0 1 3-1 2 2 0 0 1 3 1c0 2-3 4-3 4z" />
    </svg>
);
