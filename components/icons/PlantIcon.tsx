
import React from 'react';

export const PlantIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 20h10" />
        <path d="M12 20V4" />
        <path d="M12 4c-2 0-4 1-4 3v1" />
        <path d="M12 4c2 0 4 1 4 3v1" />
        <path d="M10 9s-2 1-2 3v1" />
        <path d="M14 9s2 1 2 3v1" />
    </svg>
);
