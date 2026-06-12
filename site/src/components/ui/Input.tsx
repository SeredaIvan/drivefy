import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}


export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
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
      <input
        className={`
          w-full h-[48px] px-4 
          bg-white 
          border-2 border-brand-accent-two 
          rounded-[8px] 
          text-brand-navy text-[16px]
          placeholder:text-gray-400
          focus:border-brand-accent focus:outline-none 
          transition-all duration-300
          disabled:bg-brand-light-gray disabled:cursor-not-allowed
          ${error ? 'border-brand-warn' : ''}
          ${className}
        `}
        {...props}
      />
      {error && (
        <span className="text-[12px] font-medium text-brand-warn ml-1">
          {error}
        </span>
      )}
    </div>
  );
};
