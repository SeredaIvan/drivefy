'use client';

import React from 'react';
import { ICompany } from '@/common/types/companies';
import { ContactButton } from '@/components/ui/ContactButton';

interface CompanyInfoProps {
  company: ICompany;
}

export const CompanyInfo: React.FC<CompanyInfoProps> = ({ company }) => {
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
      <h3 className="text-[24px] font-bold text-brand-navy">Контактна інформація</h3>

      <div className="flex flex-wrap gap-4">
        {company.address && (
          <div className="flex flex-col gap-1 p-4 bg-gray-50 rounded-2xl border border-gray-100 min-w-[200px] flex-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              Адреса головного офісу
            </span>
            <span className="text-brand-navy font-bold text-sm">{company.address}</span>
          </div>
        )}

        <div className="flex items-center gap-3 shrink-0">
          {company.phone && (
            <ContactButton type="phone" value={company.phone} label="Зателефонувати" />
          )}
          {company.email && (
            <ContactButton type="email" value={company.email} label="Написати email" />
          )}
        </div>
      </div>
    </div>
  );
};
