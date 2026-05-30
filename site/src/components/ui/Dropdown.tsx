'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface DropdownProps {
  label: string;
  options: { label: string; href: string }[];
}

export const Dropdown: React.FC<DropdownProps> = ({ label, options }) => {
  return (
    <div className="relative group py-2">
      <button className="flex items-center gap-1 hover:text-brand-accent transition-colors cursor-pointer">
        {label}
        <Image 
          src="/dropdown.svg" 
          alt="dropdown" 
          width={12} 
          height={12} 
          style={{ height: 'auto' }}
          className="transition-transform duration-300 group-hover:rotate-180 group-hover:translate-y-[2px]" 
        />
      </button>
      
      {/* Menu - Hidden by default, shown on group-hover */}
      <div className="absolute top-full left-0 pt-2 z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 transform origin-top scale-95 group-hover:scale-100">
        <div className="min-w-[200px] bg-white border border-gray-100 rounded-[8px] shadow-lg py-2">
          {options.map((option, index) => (
            <Link
              key={index}
              href={option.href}
              className="block px-4 py-2 text-sm text-brand-navy hover:bg-brand-light-gray hover:text-brand-accent transition-colors"
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
