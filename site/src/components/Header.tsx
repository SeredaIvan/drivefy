import React, { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getPopularCities } from '@/services/server/cities';
import { Dropdown } from './ui/Dropdown';
import { StaffActions } from './StaffActions';
import { UserActions } from './UserActions';
import { CitiesService } from '@/services/cities.service';
import { getServerSession } from '@/services/server/auth';
import { NavLink } from './ui/NavLink';
import { HeaderClient } from './HeaderClient';
import { UserRole } from '@common';

/**
 * Shared logic to get city options for both desktop and mobile
 */
async function getCityOptions() {
  const cities = await getPopularCities(5);
  return cities.length > 0
    ? [
        ...CitiesService.toDropdownOptions(cities),
        {
          label: 'Інші міста...',
          href: `/rent`,
        },
      ]
    : [];
}

/**
 * Sub-component for Desktop Cities Dropdown
 */
async function CitiesNav() {
  const cityOptions = await getCityOptions();

  if (cityOptions.length === 0) {
    return <NavLink href="/rent">Оренда авто</NavLink>;
  }

  return <Dropdown label="Оренда авто" options={cityOptions} />;
}

/**
 * Header Component
 */
export async function Header() {
  const session = await getServerSession();
  const isStaff = [UserRole.EMPLOYEE, UserRole.OWNER, UserRole.ADMIN].includes(
    (session?.role as UserRole) || '',
  );
  const cityOptions = await getCityOptions();

  const partnerOptions = [
    { label: 'Для власників авто', href: '/partners/owners' },
    { label: 'Для СТО', href: '/partners/service' },
  ];

  return (
    <header className="w-full py-[17px] border-b border-gray-100 flex items-center justify-center bg-white px-4 md:px-6 sticky top-0 z-[90]">
      <div className="max-w-[1440px] w-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Image
            src="/logo_accent.svg"
            alt="Drivefy"
            width={80}
            height={50}
            className="w-[60px] h-[37px] md:w-[80px] md:h-[50px]"
            priority
          />
          <span className="text-[24px] md:text-[32px] font-bold text-brand-navy leading-none">
            Drivefy
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-[12px] text-[16px] font-medium text-brand-navy">
          <NavLink href="/">Головна</NavLink>

          <Suspense fallback={<span className="text-gray-400">Оренда...</span>}>
            <CitiesNav />
          </Suspense>

          <NavLink href="/business">Для бізнесу</NavLink>

          <Dropdown label="Стати партнером" options={partnerOptions} />

          <NavLink href="/about">Про нас</NavLink>

          <NavLink href="/blog">Блог</NavLink>

          <StaffActions initialIsStaff={isStaff} />
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:block">
          <UserActions
            initialUser={
              session
                ? {
                    id: session.id,
                    email: session.email,
                    role: session.role as any,
                    name: session.name,
                  }
                : null
            }
          />
        </div>

        {/* Mobile Header Actions (Burger & Drawer) */}
        <Suspense fallback={null}>
          <HeaderClient
            cityOptions={cityOptions}
            initialUser={
              session
                ? {
                    id: session.id,
                    email: session.email,
                    role: session.role as any,
                    name: session.name,
                  }
                : null
            }
            initialIsStaff={isStaff}
          />
        </Suspense>
      </div>
    </header>
  );
}
