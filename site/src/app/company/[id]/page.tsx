import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCompanyById } from '@/services/server/companies';
import { getCars } from '@/services/server/cars';
import { CompanyHeader } from '@/features/company/components/CompanyHeader';
import { CompanyInfo } from '@/features/company/components/CompanyInfo';
import { PickupPointGrid } from '@/features/company/components/PickupPointGrid';
import { CarCard } from '@/components/CarCard';
import { CompanyMapSection } from '@/features/company/components/CompanyMapSection';
import { ReviewList } from '@/components/features/reviews/ReviewList';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CompanyPage({ params }: PageProps) {
  const { id } = await params;
  const companyId = parseInt(id);

  if (isNaN(companyId)) notFound();

  const company = await getCompanyById(companyId);
  if (!company) notFound();

  // Fetch cars for this company
  const carsData = await getCars({ companyId, limit: 20 });
  const cars = carsData.items;

  const reviews: any[] = [];

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-20">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10">
        {/* 1. Header */}
        <CompanyHeader company={company} />

        {/* 2. Main Content Grid */}
        <div className="flex flex-col lg:flex-row gap-10">
          {/* LEFT: Company Details & Points (30-40%) */}
          <aside className="flex-[2] flex flex-col gap-8">
            <div className="sticky top-28 flex flex-col gap-8">
              <CompanyInfo company={company} />

              <PickupPointGrid points={company.pickupPoints || []} />

              <Suspense
                fallback={
                  <div className="h-[400px] w-full bg-gray-100 animate-pulse rounded-2xl border border-gray-100" />
                }
              >
                <CompanyMapSection points={company.pickupPoints || []} />
              </Suspense>
            </div>
          </aside>

          {/* RIGHT: Cars List (60-70%) */}
          <div className="flex-[3] flex flex-col gap-8">
            <div className="flex items-center gap-3">
              <h3 className="text-2xl font-extrabold text-brand-navy">Наш автопарк</h3>
            </div>

            <div className="flex flex-wrap gap-6">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>

            {cars.length === 0 && (
              <div className="py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200 text-gray-400">
                Наразі немає доступних авто
              </div>
            )}
          </div>
        </div>

        {/* 3. Bottom: Reviews */}
        <div className="mt-16">
          <ReviewList reviews={reviews} type="company" targetId={companyId} />
        </div>
      </div>
    </div>
  );
}
