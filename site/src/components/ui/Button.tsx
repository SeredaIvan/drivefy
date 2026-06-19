import React from 'react';
import Link from 'next/link';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  width?: string;
  height?: string;
  className?: string;
  link?: string;
  isLoading?: boolean;
}


export const Button: React.FC<ButtonProps> = ({
  children,
  width,
  height,
  className = '',
  style,
  link,
  onClick,
  isLoading,
  disabled,
  ...props
}) => {
  const baseClasses =
    'font-bold rounded-[8px] px-6 flex items-center justify-center transition-all duration-300 cursor-pointer hover:bg-brand-accent-two hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed';

  // Logic to determine if we should apply default background/text colors
  const hasBgClass = className.split(' ').some((c) => c.startsWith('bg-'));
  const hasTextColorClass = className
    .split(' ')
    .some((c) => c.startsWith('text-') && !c.startsWith('text-['));

  const defaultBg = hasBgClass ? '' : 'bg-brand-accent';
  const defaultText = hasTextColorClass ? '' : 'text-white';

  const combinedClasses = `${baseClasses} ${defaultBg} ${defaultText} ${className}`;

  const customStyle = {
    width: width || 'auto',
    height: height || '44px',
    ...style,
  };

  if (link) {
    return (
      <Link href={link} className={combinedClasses} style={customStyle}>
        {children}
      </Link>
    );
  }

  return (
    <button
      className={combinedClasses}
      style={customStyle}
      onClick={onClick}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>Завантаження...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
};
