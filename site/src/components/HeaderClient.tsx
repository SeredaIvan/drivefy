'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from './ui/Button';
import { Dropdown } from './ui/Dropdown';
import { useGetPopularCitiesQuery } from '@/services/features/cities.api';
import { CitiesService } from '@/services/cities.service';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '@/store/auth.slice';
import { ICity } from '@/common/types/cities';

interface HeaderClientProps {
  initialCities?: ICity[];
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ initialCities = [] }) => {
  // Use RTK Query as synchronization layer, skip if initial data is provided
  const { data: cities = initialCities } = useGetPopularCitiesQuery(5, {
    skip: initialCities.length > 0,
  });
  
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const cityOptions = cities.length > 0 
    ? CitiesService.toDropdownOptions(cities)
    : [
        { label: 'Київ', href: '/rent/kyiv' },
        { label: 'Львів', href: '/rent/lviv' },
        { label: 'Одеса', href: '/rent/odesa' },
      ];

  const partnerOptions = [
    { label: 'Для власників авто', href: '/partners/owners' },
    { label: 'Для СТО', href: '/partners/service' },
  ];

  return (
    <header className="w-full py-[17px] border-b border-gray-100 flex items-center justify-center bg-white px-6">
      <div className="max-w-[1440px] w-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image 
            src="/logo_accent.svg" 
            alt="Drivefy" 
            width={106} 
            height={66} 
            className="min-w-[106px] min-h-[66px]" 
          />
          <span className="text-[36px] font-bold text-brand-navy leading-none">Drivefy</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden lg:flex items-center gap-[12px] text-[16px] font-medium text-brand-navy">
          <Link href="/" className="hover:text-brand-accent transition-colors">Головна</Link>
          <Dropdown label="Оренда авто" options={cityOptions} />
          <Link href="/business" className="hover:text-brand-accent transition-colors">Для бізнесу</Link>
          <Dropdown label="Стати партнером" options={partnerOptions} />
          <Link href="/about" className="hover:text-brand-accent transition-colors">Про нас</Link>
          <Link href="/blog" className="hover:text-brand-accent transition-colors">Блог</Link>
        </nav>

        {/* Auth */}
        <div className="flex items-center gap-6">
          {isAuthenticated ? (
            <Link href="/profile" className="flex items-center justify-center transition-transform hover:scale-105">
              <Image 
                src="/account.svg" 
                alt="Профіль" 
                width={48} 
                height={48} 
                className="w-12 h-12"
              />
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-[16px] font-bold text-brand-navy hover:text-brand-accent transition-colors">Вхід</Link>
              <Button width="180px" height="48px" className="text-[16px]" link="/register">Зареєструватися</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
