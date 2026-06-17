'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { IUser } from '@common';
import { Button } from './ui/Button';
import { getFullImageUrl } from '@/common/utils/image.utils';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: IUser | null;
  onLogout: () => void;
  isStaff: boolean;
  cityOptions: { label: string; href: string }[];
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  isStaff,
  cityOptions,
}) => {
  const pathname = usePathname();
  const [isRentExpanded, setIsRentExpanded] = useState(false);

  // Close drawer when route changes
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Prevent scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-[100] transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-[80%] max-w-[320px] bg-white z-[101] shadow-2xl transform transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <Link href="/" onClick={onClose} className="flex items-center gap-2">
            <Image src="/logo_accent.svg" alt="Logo" width={40} height={25} />
            <span className="text-[20px] font-bold text-brand-navy">Drivefy</span>
          </Link>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-brand-navy">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8">
          {/* User Profile Summary (if logged in) */}
          {user && (
            <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-accent/10 rounded-full flex items-center justify-center text-brand-accent font-bold overflow-hidden">
                {user.avatarUrl ? (
                  <Image
                    src={getFullImageUrl(user.avatarUrl)}
                    alt="Avatar"
                    width={40}
                    height={40}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user.name?.[0] || 'U'
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-brand-navy text-sm">
                  {user.name} {user.surname}
                </span>
                <span className="text-gray-500 text-xs truncate max-w-[160px]">{user.email}</span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex flex-col gap-4">
            <Link
              href="/"
              className={`text-lg font-semibold ${pathname === '/' ? 'text-brand-accent' : 'text-brand-navy'}`}
            >
              Головна
            </Link>

            {/* Rent with sub-items */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setIsRentExpanded(!isRentExpanded)}
                className="flex items-center justify-between text-lg font-semibold text-brand-navy"
              >
                <span>Оренда авто</span>
                <svg
                  className={`w-5 h-5 transition-transform ${isRentExpanded ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isRentExpanded && (
                <div className="flex flex-col gap-3 pl-4 border-l-2 border-gray-100">
                  {cityOptions.map((city, idx) => (
                    <Link
                      key={idx}
                      href={city.href}
                      className="text-gray-600 hover:text-brand-accent"
                    >
                      {city.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/partners/owners"
              className={`text-lg font-semibold ${pathname.startsWith('/partners') ? 'text-brand-accent' : 'text-brand-navy'}`}
            >
              Стати партнером
            </Link>

            <Link
              href="/about"
              className={`text-lg font-semibold ${pathname === '/about' ? 'text-brand-accent' : 'text-brand-navy'}`}
            >
              Про нас
            </Link>

            {user && (
              <>
                <Link
                  href="/account/bookings"
                  className={`text-lg font-semibold ${pathname.startsWith('/account/bookings') ? 'text-brand-accent' : 'text-brand-navy'}`}
                >
                  Мої бронювання
                </Link>
                <Link
                  href="/account/finances"
                  className={`text-lg font-semibold ${pathname.startsWith('/account/finances') ? 'text-brand-accent' : 'text-brand-navy'}`}
                >
                  Фінанси
                </Link>
              </>
            )}

            {isStaff && (
              <Button
                link="/workspace"
                width="100%"
                height="52px"
                className="bg-brand-accent text-white border-none shadow-lg shadow-brand-accent/20 mt-2"
              >
                Робочий кабінет
              </Button>
            )}
          </nav>

          {/* Auth Buttons */}
          <div className="mt-auto pt-6 border-t border-gray-100 flex flex-col gap-3">
            {user ? (
              <>
                <Button
                  link="/profile"
                  width="100%"
                  height="52px"
                  className="bg-brand-accent text-white border-none shadow-lg shadow-brand-accent/20 hover:opacity-95"
                >
                  Мій профіль
                </Button>
                <Button
                  onClick={onLogout}
                  width="100%"
                  height="52px"
                  className="bg-white text-brand-warn border-2 border-brand-warn shadow-none hover:bg-brand-warn/5"
                >
                  Вийти
                </Button>
              </>
            ) : (
              <>
                <Button
                  link="/login"
                  width="100%"
                  height="52px"
                  className="bg-brand-accent text-white border-none shadow-lg shadow-brand-accent/20 hover:opacity-95"
                >
                  Увійти
                </Button>
                <Button
                  link="/register"
                  width="100%"
                  height="52px"
                  className="bg-white text-brand-accent border-2 border-brand-accent hover:bg-brand-accent/5"
                >
                  Реєстрація
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
