import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCarById } from '@/services/server/cars';
import { getCompanyById } from '@/services/server/companies';
import { getReviewsByCarId } from '@/services/server/reviews';
import Image from 'next/image';
import { BookingCard } from '@/features/rentals/components/BookingCard';
import { MobileBookingBar } from '@/features/rentals/components/MobileBookingBar';
import { 
  CarSpecsGrid, 
  MobileCarHeader, 
  DesktopCarHeader, 
  EmployerSection,
  LocationSection
} from '@/features/fleet/components/CarPageLayoutParts';
import { CompanySection, ReviewsSection, SectionSkeleton } from '@/features/fleet/components/LazyCarDetailComponents';
import { CarStatus } from "@common";
import dayjs from 'dayjs';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function CompanyWrapper({ companyId }: { companyId: number }) {
  if (!companyId) return null;
  const company = await getCompanyById(companyId);
  if (!company) return null;
  return <CompanySection company={company} />;
}

async function ReviewsWrapper({ carId }: { carId: string }) {
  const reviews = await getReviewsByCarId(carId);
  return <ReviewsSection reviews={reviews} />;
}

export default async function CarDetailPage({ params }: PageProps) {
  const { id } = await params;
  const car = await getCarById(id);

  if (!car) notFound();

  const isAvailable = car.status === CarStatus.AVAILABLE;
  
  const getDisabledMessage = () => {
    switch (car.status) {
      case CarStatus.RENTED: return 'Цей автомобіль вже орендовано іншим клієнтом';
      case CarStatus.MAINTENANCE: return 'Автомобіль на технічному обслуговуванні';
      case CarStatus.UNAVAILABLE: return 'Автомобіль тимчасово недоступний';
      default: return 'Бронювання наразі недоступне';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-32 lg:pb-20">
      {/* 1. Sticky Mobile Header (Client Component) */}
      <MobileCarHeader car={car} />

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-10">
        
        {/* LEFT BLOCK: Content */}
        <div className="flex-1 flex flex-col gap-10 min-w-0">
          
          {/* Breadcrumbs (Desktop only) */}
          {
            //TODO fix Breadcrumbs
          }
          <div className="hidden lg:flex items-center gap-2 text-sm text-gray-400 font-medium">
            <span>Головна</span> <span>/</span> <span>Оренда</span> <span>/</span> <span>{car.pickupPoint?.city?.name || 'Україна'}</span> <span>/</span> <span className="text-brand-navy">{car.carBrand?.name} {car.carModel?.name}</span>
          </div>

          {/* 1. Gallery */}
          <div className="relative aspect-[16/9] w-full rounded-[32px] overflow-hidden shadow-sm bg-gray-50 group">
            <Image 
              src={car.imageUrl || '/no_image.jpg'}
              alt={`${car.carBrand?.name} ${car.carModel?.name}`}
              fill
              priority
              className={`object-cover transition-all duration-700 ${!isAvailable ? 'blur-[4px] grayscale-[30%] scale-105' : ''}`}
            />
            {!isAvailable && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center p-6 text-center">
                 <div className="bg-white/90 backdrop-blur-md px-8 py-4 rounded-2xl shadow-2xl border border-white/20 transform animate-in zoom-in-95 duration-500">
                    <span className="text-brand-navy text-xl md:text-2xl font-black uppercase tracking-widest flex items-center gap-3">
                       <span className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
                       {car.status === CarStatus.RENTED ? 'Вже орендовано' : 'Недоступно'}
                    </span>
                 </div>
              </div>
            )}
          </div>

          {/* 2. Header Info (Client Component) */}
          <div className="flex flex-col gap-4">
            <DesktopCarHeader car={car} />

            {/* 3. Specs Grid (Client Component) */}
            <CarSpecsGrid car={car} />
          </div>

          {/* 4. Info Blocks */}
          <div className="flex flex-col gap-4">
            <EmployerSection>
               <Suspense fallback={<div className="h-20 bg-gray-100 animate-pulse rounded-xl" />}>
                 <CompanyWrapper companyId={car.companyId} />
               </Suspense>
            </EmployerSection>

            <LocationSection point={car.pickupPoint} />
          </div>

          {/* 6. Reviews */}
          <Suspense fallback={<SectionSkeleton />}>
            <ReviewsWrapper carId={id} />
          </Suspense>
        </div>

        {/* RIGHT BLOCK: Booking (Desktop only) */}
        <aside className="hidden lg:block w-[380px] shrink-0" id="booking-card-desktop">
          <div className="sticky top-28">
            <BookingCard 
              carId={car.id}
              dailyPrice={car.dailyPrice} 
              disabled={!isAvailable} 
              disabledMessage={getDisabledMessage()} 
            />
          </div>
        </aside>

      </div>

      {/* Mobile Fixed Bottom Bar */}
      <MobileBookingBar carId={car.id} dailyPrice={car.dailyPrice} disabled={!isAvailable} />
    </div>
  );
}
