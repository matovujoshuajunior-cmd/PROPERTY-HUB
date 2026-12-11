import React from 'react';

interface LogoProps {
  variant?: 'horizontal' | 'stacked' | 'monogram' | 'pill';
  className?: string;
}

export default function Logo({ variant = 'horizontal', className = '' }: LogoProps) {
  // Monogram for mobile headers or tight spaces
  if (variant === 'monogram') {
    return (
      <svg viewBox="0 0 240 90" width="100" height="38" className={className} xmlns="http://www.w3.org/2000/svg">
        <path d="M46 12 C28 12 14 26 14 44 C14 65 46 77 46 77 C46 77 78 65 78 44 C78 26 64 12 46 12 Z" fill="#059669"/>
        <path d="M46 27 L30 40 L35 40 L35 55 L43 55 L43 46 L49 46 L49 55 L57 55 L57 40 L62 40 Z" fill="#ffffff"/>
        <text x="90" y="57" fontFamily="Inter, system-ui, sans-serif" fontSize="36" fontWeight="800" letterSpacing="-1">
          <tspan fill="currentColor">ph</tspan><tspan fill="#059669">ug</tspan>
        </text>
      </svg>
    );
  }

  // Pill tag for property cards or badges
  if (variant === 'pill') {
    return (
      <svg viewBox="0 0 280 76" width="140" height="38" className={className} xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="272" height="68" rx="34" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5"/>
        <path d="M42 15 C28 15 17 26 17 40 C17 55 42 63 42 63 C42 63 67 55 67 40 C67 26 56 15 42 15 Z" fill="#059669"/>
        <path d="M42 26 L29 36 L33 36 L33 48 L39 48 L39 41 L45 41 L45 48 L51 48 L51 36 L55 36 Z" fill="#ffffff"/>
        <text x="78" y="46" fontFamily="Inter, system-ui, sans-serif" fontSize="22" fontWeight="800" letterSpacing="-0.5">
          <tspan fill="currentColor">propertyhub</tspan><tspan fill="#059669">ug</tspan>
        </text>
      </svg>
    );
  }

  // Default: Horizontal Nav Lockup (Best for main header)
  return (
    <svg viewBox="0 0 420 110" width="180" height="48" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="emGradHeader" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981"/>
          <stop offset="100%" stopColor="#047857"/>
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="94" rx="16" ry="3.5" fill="#059669" opacity="0.22"/>
      <path d="M56 14 C34 14 17 31 17 53 C17 78 56 91 56 91 C56 91 95 78 95 53 C95 31 78 14 56 14 Z" fill="url(#emGradHeader)"/>
      <path d="M56 32 L36 48 L42 48 L42 66 L52 66 L52 55 L60 55 L60 66 L70 66 L70 48 L76 48 Z" fill="#ffffff"/>
      <rect x="53.5" y="42" width="5" height="5" rx="1" fill="#059669"/>
      <text x="112" y="65" fontFamily="Inter, system-ui, sans-serif" fontSize="33" fontWeight="800" letterSpacing="-0.8">
        <tspan fill="currentColor">propertyhub</tspan><tspan fill="#059669">ug</tspan>
      </text>
    </svg>
  );
}
