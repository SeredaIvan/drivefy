'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface DropdownProps {
  label: string;
  options: { label: string; href: string }[];
}

export const Dropdown: React.FC<DropdownProps> = ({ label, options }) => {
  const pathname = usePathname();
  const isAnyOptionActive = options.some((option) => pathname === option.href);

  return (
    <div className="relative group py-2">
      <button
        className={`flex items-center gap-1 transition-colors cursor-pointer ${isAnyOptionActive ? 'text-brand-accent' : 'hover:text-brand-accent'}`}
      >
        {label}
        <Image
          src="/dropdown.svg"
          alt="dropdown"
          width={12}
          height={12}
          style={{ height: 'auto', width: 'auto' }}
          className={`transition-transform duration-300 group-hover:rotate-180 group-hover:translate-y-[2px] ${isAnyOptionActive ? 'brightness-0 saturate-100 invert-[58%] sepia-[48%] font-bold saturate-[3200%] hue-rotate-[1deg] brightness-[101%] contrast-[97%]' : ''}`}
        />
      </button>

      {/* Menu - Hidden by default, shown on group-hover */}
      <div className="absolute top-full left-0 pt-2 z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 transform origin-top scale-95 group-hover:scale-100">
        <div className="min-w-[200px] bg-white border border-gray-100 rounded-[8px] shadow-lg py-2">
          {options.map((option, index) => {
            const isActive = pathname === option.href;
            return (
              <Link
                key={index}
                href={option.href}
                className={`block px-4 py-2 text-sm transition-colors ${isActive ? 'text-brand-accent bg-brand-light-gray font-medium' : 'text-brand-navy hover:bg-brand-light-gray hover:text-brand-accent'}`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
