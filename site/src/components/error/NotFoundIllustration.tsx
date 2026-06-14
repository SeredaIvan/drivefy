import React from 'react';

export const NotFoundIllustration = () => {
  return (
    <div className="relative mb-8">
      <h1 className="text-[120px] md:text-[200px] font-black text-brand-navy/5 leading-none select-none">
        404
      </h1>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white p-4 rounded-full shadow-xl border border-gray-50">
          <svg
            width="80"
            height="80"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-brand-accent animate-pulse"
          >
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 13.1V16c0 .6.4 1 1 1h2" />
            <circle cx="7" cy="17" r="2" />
            <path d="M9 17h6" />
            <circle cx="17" cy="17" r="2" />
          </svg>
        </div>
      </div>
    </div>
  );
};
