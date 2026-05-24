import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { label: string; value: string | number }[];
  containerClassName?: string;
}

export const Select: React.FC<SelectProps> = ({ 
  label, 
  error, 
  options,
  className = '', 
  containerClassName = '',
  ...props 
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label className="text-[14px] font-semibold text-brand-navy ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className={`
            w-full h-[48px] px-4 
            bg-white 
            border-2 border-brand-accent-two 
            rounded-[8px] 
            text-brand-navy text-[16px]
            appearance-none
            focus:border-brand-accent focus:outline-none 
            transition-all duration-300
            disabled:bg-brand-light-gray disabled:cursor-not-allowed
            ${error ? 'border-brand-warn' : ''}
            ${className}
          `}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1L6 6L11 1" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
      {error && (
        <span className="text-[12px] font-medium text-brand-warn ml-1">
          {error}
        </span>
      )}
    </div>
  );
};
