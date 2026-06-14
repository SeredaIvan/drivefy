'use client';

import React from 'react';
import Image from 'next/image';
import { ICompany } from '@/common/types/companies';
import { getFullImageUrl } from '@/common/utils/image.utils';

interface CompanyHeaderProps {
  company: ICompany;
}

export const CompanyHeader: React.FC<CompanyHeaderProps> = ({ company }) => {
  return (
    <div className="flex items-center gap-6 mb-8">
      <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-3xl flex items-center justify-center overflow-hidden border border-gray-100 p-4 shadow-sm">
        {company.logoUrl ? (
          <Image
            src={getFullImageUrl(company.logoUrl!)}
            alt={company.name}
            width={80}
            height={80}
            className="object-contain"
            unoptimized
          />
        ) : (
          <span className="text-3xl font-bold text-brand-accent">{company.name.charAt(0)}</span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-brand-navy">{company.name}</h1>
        {company.carsCount !== undefined && (
          <p className="text-gray-400 font-medium">
            Парк авто: <span className="text-brand-accent font-bold">{company.carsCount}</span>
          </p>
        )}
      </div>
    </div>
  );
};
