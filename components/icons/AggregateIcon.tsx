
import React from 'react';

export const AggregateIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 16 4-4-4-4"/>
        <path d="m8 12H4"/>
        <path d="m20 12h-8"/>
        <path d="m12 20 4-4-4-4"/>
        <path d="m8 16H4"/>
        <path d="m20 16h-8"/>
        <path d="m12 8 4-4-4-4"/>
        <path d="m8 4H4"/>
        <path d="m20 4h-8"/>
    </svg>
);
