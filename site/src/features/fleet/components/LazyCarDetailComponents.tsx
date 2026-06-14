'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ICompany } from '@common';
import { getFullImageUrl } from '@/common/utils/image.utils';
import { IReview } from '@/services/server/reviews';
import { StarFilled, RightOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

import { ContactButton } from '@/components/ui/ContactButton';
import { ReviewList } from '@/components/features/reviews/ReviewList';

export const CompanySection: React.FC<{ company: ICompany }> = ({ company }) => {
  return (
    <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[20px] font-bold text-brand-navy">Про компанію</h3>
        <Link
          href={`/company/${company.id}`}
          className="px-4 py-2 bg-brand-accent/10 text-brand-accent text-xs font-bold rounded-xl hover:bg-brand-accent hover:text-white transition-all flex items-center gap-2"
        >
          Більше про компанію <RightOutlined className="text-[10px]" />
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-gray-50 rounded-[20px]">
        {/* Logo + Name */}
        <div className="flex items-center gap-3 md:contents">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-100 p-2 shrink-0 shadow-sm">
            {company.logoUrl ? (
              <Image
                src={getFullImageUrl(company.logoUrl!)}
                alt={company.name}
                width={48}
                height={48}
                className="object-contain"
                unoptimized
              />
            ) : (
              <span className="text-xl font-bold text-brand-accent">{company.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 min-w-0 flex-1">
            <h4 className="text-[16px] font-extrabold text-brand-navy leading-snug truncate">
              {company.name}
            </h4>
            <p className="text-gray-400 text-[11px] font-medium truncate">{company.address}</p>
          </div>
        </div>

        {/* Contacts */}
        <div className="flex flex-col md:flex-row md:items-center gap-2 shrink-0">
          {company.phone && (
            <ContactButton
              type="phone"
              value={company.phone}
              label="Телефон"
              className="w-full md:w-auto"
            />
          )}
          {company.email && (
            <ContactButton
              type="email"
              value={company.email}
              label="Email"
              className="w-full md:w-auto"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const ReviewsSection: React.FC<{ reviews: IReview[] }> = ({ reviews }) => {
  return <ReviewList reviews={reviews} type="car" />;
};

export const CarDetailSkeleton = () => (
  <div className="w-full h-[400px] bg-white rounded-[32px] animate-pulse border border-gray-100" />
);

export const SectionSkeleton = () => (
  <div className="w-full h-[200px] bg-white rounded-[32px] animate-pulse border border-gray-100" />
);
