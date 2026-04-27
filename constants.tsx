
import React from 'react';

export const COLORS = {
  primary: '#003F88',
  secondary: '#00B4D8',
  success: '#078836',
  warning: '#e6a23c',
  danger: '#cf4444',
};

export const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=0D8ABC&color=fff&name=User';

// Removed random AVATARS array as per user request to enforce manual upload or generic fallback

export const TEAM_MEMBERS: any[] = [];


export const Logo: React.FC<{ className?: string; variant?: 'white' | 'black' }> = ({ className = "h-8", variant = 'black' }) => {
  return (
    <div className={`flex items-center select-none ${className}`}>
      <img 
        src="/ocean-logo.png" 
        alt="Ocean Group" 
        className={`h-full w-auto object-contain transition-all duration-300 scale-[1.35] origin-left ${variant === 'white' ? 'brightness-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''}`} 
      />
    </div>
  );
};
