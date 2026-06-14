import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getPickupPointById } from '@/services/server/pickup-points';
import { getCars } from '@/services/server/cars';
import { CarCard } from '@/components/CarCard';
import { CompanyMapSection } from '@/features/company/components/CompanyMapSection';
import { PickupPointHeader } from '@/features/company/components/PickupPointHeader';
import { PickupPointDetails } from '@/features/company/components/PickupPointDetails';
import { getFullImageUrl } from '@/common/utils/image.utils';
import Image from 'next/image';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PickupPointPage({ params }: PageProps) {
  const { id } = await params;
  const pointId = parseInt(id);

  if (isNaN(pointId)) notFound();

  const point = await getPickupPointById(pointId);
  if (!point) notFound();

  const company = point.company;

  // Fetch cars available at this pickup point
  const carsData = await getCars({ pickupPointId: pointId, limit: 12 });
  const cars = carsData.items;

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-20">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10">
        <PickupPointHeader point={point} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT: Details & Map */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8">
              <PickupPointDetails point={point} />

              <div className="h-[300px] md:h-full min-h-[250px] relative rounded-2xl overflow-hidden border border-gray-100">
                <Suspense
                  fallback={<div className="h-full w-full bg-gray-100 animate-pulse rounded-2xl" />}
                >
                  <CompanyMapSection points={[point]} centerPoint={point.mapLocation} zoom={15} />
                </Suspense>
              </div>
            </div>

            {/* Bottom: All cars at this point */}
            <div className="flex flex-col gap-6">
              <h3 className="text-2xl font-bold text-brand-navy">Доступні авто на цій локації</h3>
              <div className="flex flex-wrap gap-6">
                {cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
              {cars.length === 0 && (
                <div className="py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200 text-gray-400">
                  На цій локації поки що немає доступних авто
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Company card or similar info */}
          <aside className="lg:col-span-4">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6 sticky top-28">
              <h3 className="text-xl font-bold text-brand-navy">Про компанію</h3>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center p-2 border border-gray-100">
                  {company?.logoUrl ? (
                    <Image
                      src={getFullImageUrl(company.logoUrl)}
                      alt={company.name}
                      width={48}
                      height={48}
                      className="object-contain w-full h-full"
                      unoptimized
                    />
                  ) : (
                    <span className="text-xl font-bold text-brand-accent">
                      {company?.name?.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-brand-navy leading-snug">
                    {company?.name}
                  </span>
                  <Link
                    href={`/company/${company?.id}`}
                    className="text-brand-accent text-xs font-bold hover:underline"
                  >
                    Переглянути всі пропозиції
                  </Link>
                </div>
              </div>
              <div className="w-full h-[1px] bg-gray-50" />
              <p className="text-gray-400 text-xs leading-relaxed">
                Ця точка видачі належить компанії {company?.name}. Ви можете забронювати будь-яке
                авто з представлених зліва та отримати його за цією адресою.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
