import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', collapsed = false }) => {
  const logoWidths = {
    sm: 'w-20',
    md: 'w-32',
    lg: 'w-40'
  };

  return (
    <div className={`flex items-center select-none ${className}`}>
      <img
        src={collapsed ? '/assets/vista-mark.png' : '/assets/vista-logo.png'}
        alt="VISTA"
        className={`block shrink-0 object-contain ${collapsed ? 'h-8 w-8' : `${logoWidths[size]} h-auto`}`}
      />
    </div>
  );
};
