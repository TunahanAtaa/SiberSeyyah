import React from 'react';

export default function LogoTest() {
  return (
    <div className="flex gap-4 p-8 bg-slate-900 items-center justify-center">
      {/* 16px */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7" stroke="var(--accent)" strokeWidth="1.5" />
        <polygon points="12,4.5 18.5,8.25 18.5,15.75 12,19.5 5.5,15.75 5.5,8.25" stroke="var(--accent-hover)" strokeWidth="1" opacity="0.5" />
        <path d="M 19 5 L 10 10 L 5 19 Z" fill="var(--accent-hover)" />
        <path d="M 19 5 L 14 14 L 5 19 Z" fill="var(--accent)" />
      </svg>
      {/* 24px */}
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7" stroke="var(--accent)" strokeWidth="1.5" />
        <polygon points="12,4.5 18.5,8.25 18.5,15.75 12,19.5 5.5,15.75 5.5,8.25" stroke="var(--accent-hover)" strokeWidth="1" opacity="0.5" />
        <path d="M 19 5 L 10 10 L 5 19 Z" fill="var(--accent-hover)" />
        <path d="M 19 5 L 14 14 L 5 19 Z" fill="var(--accent)" />
      </svg>
      {/* 32px */}
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7" stroke="var(--accent)" strokeWidth="1.5" />
        <polygon points="12,4.5 18.5,8.25 18.5,15.75 12,19.5 5.5,15.75 5.5,8.25" stroke="var(--accent-hover)" strokeWidth="1" opacity="0.5" />
        <path d="M 19 5 L 10 10 L 5 19 Z" fill="var(--accent-hover)" />
        <path d="M 19 5 L 14 14 L 5 19 Z" fill="var(--accent)" />
      </svg>
    </div>
  );
}
