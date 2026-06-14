import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HeroSection } from '@/features/home/components/HeroSection';
import { CitySearch } from '@/features/home/components/CitySearch';
import { PopularCars, PopularCarsSkeleton } from '@/features/home/components/PopularCars';
import { HowItWorks } from '@/features/home/components/HowItWorks';
import { WhyDrivefy } from '@/features/home/components/WhyDrivefy';
import { StatsBar } from '@/features/home/components/StatsBar';
import { PartnersCTA } from '@/features/home/components/PartnersCTA';
import {
  getCarsCount,
  getCitiesCount,
  getCompaniesCount,
  getReviewsAverage,
} from '@/services/server/stats';

export const metadata: Metadata = {
  title: 'Drivefy — оренда авто по всій Україні | Бронювання онлайн',
  description:
    'Орендуйте автомобіль онлайн за хвилину: сотні перевірених авто від надійних партнерів у 25+ містах України. Чесні ціни, страховка, безпечна оплата карткою.',
  keywords: [
    'оренда авто',
    'прокат автомобілів',
    'оренда машини Україна',
    'car rental Ukraine',
    'Drivefy',
  ],
  openGraph: {
    title: 'Drivefy — оренда авто по всій Україні',
    description:
      'Сотні перевірених автомобілів від надійних партнерів. Бронюйте онлайн за хвилину.',
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Drivefy',
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/',
  },
};

export default async function Home() {
  const [carsCount, citiesCount, companiesCount, reviewsAverage] = await Promise.all([
    getCarsCount(),
    getCitiesCount(),
    getCompaniesCount(),
    getReviewsAverage(),
  ]);

  return (
    <div className="flex flex-col bg-white">
      <HeroSection />

      <div className="container mx-auto px-6 max-w-[1200px] relative">
        <CitySearch />
      </div>

      <Suspense fallback={<PopularCarsSkeleton />}>
        <PopularCars />
      </Suspense>

      <HowItWorks />
      <WhyDrivefy />
      <StatsBar
        carsCount={carsCount}
        citiesCount={citiesCount}
        companiesCount={companiesCount}
        satisfiedPercent={reviewsAverage.satisfiedPercent}
      />
      <PartnersCTA />
    </div>
  );
}
