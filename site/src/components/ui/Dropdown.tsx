'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface DropdownProps {
  label: string;
  options: { label: string; href: string }[];
}

export const Dropdown: React.FC<DropdownProps> = ({ label, options }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div 
      className="relative group"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="flex items-center gap-1 hover:text-brand-accent transition-colors">
        {label}
        <Image 
          src="/dropdown.svg" 
          alt="dropdown" 
          width={12} 
          height={12} 
          style={{ height: 'auto' }}
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180 translate-y-[2px]' : ''}`} 
        />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 pt-2 z-50">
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
      )}
    </div>
  );
};
