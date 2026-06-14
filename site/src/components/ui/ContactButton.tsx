'use client';

import React from 'react';
import { makePhoneCall, sendEmail } from '@common';

interface ContactButtonProps {
  type: 'phone' | 'email';
  value: string;
  label?: string;
  className?: string;
  variant?: 'card' | 'link' | 'icon';
}

export const ContactButton: React.FC<ContactButtonProps> = ({
  type,
  value,
  label,
  className = '',
  variant = 'card',
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (type === 'phone') makePhoneCall(value);
    else sendEmail(value);
  };

  const Icon = ({ size = 'w-5 h-5' }: { size?: string }) =>
    type === 'phone' ? (
      <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        />
      </svg>
    ) : (
      <svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    );

  if (variant === 'icon') {
    return (
      <button
        onClick={handleClick}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm
          ${type === 'phone' ? 'bg-brand-accent text-white hover:bg-brand-accent-two' : 'bg-brand-navy text-white hover:opacity-90'}
          ${className}`}
        title={value}
      >
        <Icon />
      </button>
    );
  }

  if (variant === 'link') {
    return (
      <button
        onClick={handleClick}
        className={`inline-flex items-center gap-2 font-semibold transition-colors hover:underline
          ${type === 'phone' ? 'text-brand-accent' : 'text-brand-navy underline'}
          ${className}`}
      >
        <Icon size="w-4 h-4" />
        {value}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all group w-fit
        ${
          type === 'phone'
            ? 'bg-brand-accent/5 border-brand-accent/10 hover:border-brand-accent/40 hover:bg-brand-accent/10'
            : 'bg-brand-navy/5 border-brand-navy/10 hover:border-brand-navy/30 hover:bg-brand-navy/10'
        } ${className}`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm
        ${type === 'phone' ? 'bg-brand-accent text-white' : 'bg-brand-navy text-white'}
      `}
      >
        <Icon size="w-4 h-4" />
      </div>
      <div className="flex flex-col items-start text-left">
        {label && (
          <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider leading-none mb-1">
            {label}
          </span>
        )}
        <span
          className={`font-bold ${type === 'phone' ? 'text-brand-accent' : 'text-brand-navy'} leading-none`}
        >
          {value}
        </span>
      </div>
    </button>
  );
};
