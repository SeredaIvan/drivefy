import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getPopularCities } from '@/services/server/cities';
import { Dropdown } from './ui/Dropdown';
import { StaffActions } from './StaffActions';
import { UserActions } from './UserActions';
import { CitiesService } from '@/services/cities.service';

/**
 * Server Component: Header
 * Handles stable navigation and data fetching with 24h cache.
 * Uses specialized client blocks for auth-dependent UI.
 */
export const Header: React.FC = async () => {
  // Fetch cities on server with revalidate: 86400 (24h)
  const cities = await getPopularCities(5);
  
  const cityOptions = cities.length > 0 
    ? [...CitiesService.toDropdownOptions(cities), { 
        label: "Інші міста...", 
        href: `/rent` 
      }]
    : [];

  const partnerOptions = [
    { label: 'Для власників авто', href: '/partners/owners' },
    { label: 'Для СТО', href: '/partners/service' },
  ];

  return (
    <header className="w-full py-[17px] border-b border-gray-100 flex items-center justify-center bg-white px-6">
      <div className="max-w-[1440px] w-full flex items-center justify-between">
        {/* Logo - Stable SSR */}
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

        {/* Navigation - Stable SSR parts */}
        <nav className="hidden lg:flex items-center gap-[12px] text-[16px] font-medium text-brand-navy">
          <Link href="/" className="hover:text-brand-accent transition-colors">
            Головна
          </Link>

          {cityOptions.length > 0 ? (
            <Dropdown label="Оренда авто" options={cityOptions} />
          ) : (
            <Link href="/rent" className="hover:text-brand-accent transition-colors">
              Оренда авто
            </Link>
          )}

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

          {/* Dynamic Client Block */}
          <StaffActions />
        </nav>

        {/* Auth - Dynamic Client Block */}
        <UserActions />
      </div>
    </header>
  );
};
