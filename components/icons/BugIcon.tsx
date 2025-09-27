import React from 'react';

export const BugIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h-4a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4"/>
        <path d="m19 20-3-3"/>
        <path d="m19 14-3 3"/>
        <path d="m13 4-1 3"/>
        <path d="m9 4 1 3"/>
        <path d="M4 12h12"/>
        <path d="m4.5 7.5 1 1"/>
        <path d="m13.5 7.5-1 1"/>
    </svg>
);