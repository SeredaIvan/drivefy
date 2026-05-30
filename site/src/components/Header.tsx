import React, { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getPopularCities } from '@/services/server/cities';
import { Dropdown } from './ui/Dropdown';
import { StaffActions } from './StaffActions';
import { UserActions } from './UserActions';
import { CitiesService } from '@/services/cities.service';
import { getServerSession } from '@/services/server/auth';

/**
 * Sub-component to fetch and render city options.
 * This is the async part that will be suspended internally.
 */
async function CitiesNav() {
  const cities = await getPopularCities(5);
  
  const cityOptions = cities.length > 0 
    ? [...CitiesService.toDropdownOptions(cities), { 
        label: "Інші міста...", 
        href: `/rent` 
      }]
    : [];

  if (cityOptions.length === 0) {
    return (
      <Link href="/rent" className="hover:text-brand-accent transition-colors">
        Оренда авто
      </Link>
    );
  }

  return <Dropdown label="Оренда авто" options={cityOptions} />;
}

/**
 * Header Component
 * Now async to fetch server-side session for SSR auth state.
 */
export async function Header() {
  const session = await getServerSession();
  const isStaff = ['owner', 'admin', 'employee'].includes(session?.role || '');

  const partnerOptions = [
    { label: 'Для власників авто', href: '/partners/owners' },
    { label: 'Для СТО', href: '/partners/service' },
  ];

  return (
    <header className="w-full py-[17px] border-b border-gray-100 flex items-center justify-center bg-white px-6">
      <div className="max-w-[1440px] w-full flex items-center justify-between">
        {/* Logo - Stable Shell */}
        <Link href="/" className="flex items-center gap-2">
          <Image 
            src="/logo_accent.svg" 
            alt="Drivefy" 
            width={106} 
            height={66} 
            className="min-w-[106px] min-h-[66px]" 
            priority
            style={{ height: 'auto' }}
          />
          <span className="text-[36px] font-bold text-brand-navy leading-none">Drivefy</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden lg:flex items-center gap-[12px] text-[16px] font-medium text-brand-navy">
          <Link href="/" className="hover:text-brand-accent transition-colors">
            Головна
          </Link>

          {/* Suspended city list */}
          <Suspense fallback={<span className="text-gray-400">Оренда...</span>}>
            <CitiesNav />
          </Suspense>

          <Link href="/business" className="hover:text-brand-accent transition-colors">
            Для бізнесу
          </Link>

          <Dropdown label="Стати партнером" options={partnerOptions} />

          <Link href="/about" className="hover:text-brand-accent transition-colors">
            Про нас
          </Link>

          <Link href="/blog" className="hover:text-brand-accent transition-colors">
            Блог
          </Link>

          {/* Dynamic Client Block with initial server session */}
          <StaffActions initialIsStaff={isStaff} />
        </nav>

        {/* Auth - Dynamic Client Block with initial server session */}
        <UserActions initialUser={session ? { id: session.id, email: session.email, role: session.role as any, name: session.name } : null} />
      </div>
    </header>
  );
}
