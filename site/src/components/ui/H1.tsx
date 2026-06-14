import React from 'react';

interface H1Props {
  children: React.ReactNode;
  white?: boolean;
  className?: string;
}

const SIZE_TOKEN = /^(?:[a-z]+:)?text-(?:\[|\d?xl|xs|sm|base|lg)/;

export const H1: React.FC<H1Props> = ({ children, white = false, className = '' }) => {
  const hasCustomSize = className.split(/\s+/).some((c) => SIZE_TOKEN.test(c));
  const sizeClasses = hasCustomSize ? '' : 'text-4xl md:text-6xl';
  const colorClass = white ? 'text-white' : 'text-brand-navy-dark';

  return (
    <h1
      className={`font-bold leading-tight ${sizeClasses} ${colorClass} ${className}`
        .replace(/\s+/g, ' ')
        .trim()}
    >
      {children}
    </h1>
  );
};
