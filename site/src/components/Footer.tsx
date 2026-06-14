'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export const Footer = () => {
  const pathname = usePathname();
  if (pathname?.startsWith('/workspace')) return null;

  const currentYear = new Date().getFullYear();
  const swaggerUrl = process.env.NEXT_PUBLIC_SWAGGER_URL || 'http://localhost:3000/api/docs';

  return (
    <footer id="main-footer" className="bg-brand-navy-dark text-white pt-16 pb-8 px-4 md:px-8">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        {/* Company Info */}
        <div className="flex flex-col gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo_white.svg"
              alt="Drivefy"
              width={60}
              height={37}
              className="w-[60px] h-[37px]"
            />
            <span className="text-[24px] font-bold text-white">Drivefy</span>
          </Link>
          <p className="text-gray-400 max-w-xs leading-relaxed">
            Ваш надійний партнер у світі оренди автомобілів. Ми робимо подорожі доступними та
            комфортними.
          </p>
          <div className="flex gap-4">
            <a
              href="#"
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-brand-accent transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a
              href="#"
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-brand-accent transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-5.838 2.435-5.838 5.838s2.435 5.838 5.838 5.838 5.838-2.435 5.838-5.838-2.435-5.838-5.838-5.838zm0 9.513c-2.03 0-3.675-1.645-3.675-3.675 0-2.03 1.645-3.675 3.675-3.675 2.03 0 3.675 1.645 3.675 3.675 0 2.03-1.645 3.675-3.675 3.675zm7.346-10.176c0 .732-.593 1.325-1.325 1.325-.731 0-1.324-.593-1.324-1.325 0-.731.593-1.324 1.324-1.324.732 0 1.325.593 1.325 1.324z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-6">
          <h4 className="text-[18px] font-bold text-white">Швидкі посилання</h4>
          <nav className="flex flex-col gap-4">
            <Link href="/rent" className="text-gray-400 hover:text-brand-accent transition-colors">
              Оренда авто
            </Link>
            <Link
              href="/business"
              className="text-gray-400 hover:text-brand-accent transition-colors"
            >
              Для бізнесу
            </Link>
            <Link href="/about" className="text-gray-400 hover:text-brand-accent transition-colors">
              Про нас
            </Link>
            <Link href="/blog" className="text-gray-400 hover:text-brand-accent transition-colors">
              Блог
            </Link>
          </nav>
        </div>

        {/* Legal & Terms */}
        <div className="flex flex-col gap-6">
          <h4 className="text-[18px] font-bold text-white">Інформація</h4>
          <nav className="flex flex-col gap-4">
            <Link
              href="/privacy"
              className="text-gray-400 hover:text-brand-accent transition-colors"
            >
              Політика конфіденційності
            </Link>
            <Link href="/terms" className="text-gray-400 hover:text-brand-accent transition-colors">
              Умови використання
            </Link>
            <Link href="/faq" className="text-gray-400 hover:text-brand-accent transition-colors">
              Питання та відповіді
            </Link>
            <Link
              href="/contacts"
              className="text-gray-400 hover:text-brand-accent transition-colors"
            >
              Контакти
            </Link>
          </nav>
        </div>

        {/* Tech Section */}
        <div className="flex flex-col gap-6">
          <h4 className="text-[18px] font-bold text-white">Розробникам</h4>
          <nav className="flex flex-col gap-4">
            <a
              href={swaggerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-navy rounded-xl border border-white/10 hover:bg-brand-navy-dark hover:border-brand-accent transition-all text-sm font-medium"
            >
              <svg className="w-5 h-5 text-brand-accent" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm0 19c-3.866 0-7-3.134-7-7s3.134-7 7-7 7 3.134 7 7-3.134 7-7 7zm1-11h-2v3h-3v2h3v3h2v-3h3v-2h-3v-3z" />
              </svg>
              API Swagger Docs
            </a>
          </nav>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1600px] mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 text-sm">
        <p className="!text-gray-500 text-sm font-normal">
          © {currentYear} Drivefy. Всі права захищено.
        </p>
        <div className="flex gap-6">
          <span>Розроблено з ❤️ для вашого комфорту</span>
        </div>
      </div>
    </footer>
  );
};
