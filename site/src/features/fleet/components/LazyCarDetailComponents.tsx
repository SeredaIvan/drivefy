'use client';

import React from 'react';
import Image from 'next/image';
import { ICompany } from '@/features/auth/api/companies.api';
import { IReview } from '@/services/server/reviews';
import { StarFilled } from '@ant-design/icons';
import dayjs from 'dayjs';

import { ContactButton } from '@/components/ui/ContactButton';

export const CompanySection: React.FC<{ company: ICompany }> = ({ company }) => {
  return (
      <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col gap-4">
        <h3 className="text-[20px] font-bold text-brand-navy">Про компанію</h3>

        <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-gray-50 rounded-[20px]">
          {/* Logo + Name */}
          <div className="flex items-center gap-3 md:contents">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-100 p-2 shrink-0 shadow-sm">
              {company.logoUrl ? (
                  <Image src={company.logoUrl} alt={company.name} width={48} height={48} className="object-contain" />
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
                <ContactButton type="phone" value={company.phone} label="Телефон" className="w-full md:w-auto" />
            )}
            {company.email && (
                <ContactButton type="email" value={company.email} label="Email" className="w-full md:w-auto" />
            )}
          </div>
        </div>
      </div>
  );
};

export const ReviewsSection: React.FC<{ reviews: IReview[] }> = ({ reviews }) => {
  const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length
  }));

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h3 className="text-[24px] font-bold text-brand-navy">Рейтинги та відгуки</h3>
        
        {reviews.length > 0 && (
          <div className="flex items-center gap-6 bg-gray-50 px-6 py-4 rounded-2xl">
            <div className="flex flex-col items-center">
              <span className="text-[32px] font-extrabold text-brand-navy leading-none">{averageRating}</span>
              <div className="flex items-center gap-0.5 mt-1">
                {[...Array(5)].map((_, i) => (
                  <StarFilled key={i} className={i < Math.round(Number(averageRating)) ? 'text-yellow-400 text-xs' : 'text-gray-200 text-xs'} />
                ))}
              </div>
              <span className="text-[10px] text-gray-400 font-bold uppercase mt-1">{reviews.length} відгуків</span>
            </div>
            
            <div className="flex flex-col gap-1 flex-1 min-w-[150px]">
              {ratingCounts.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-gray-400 w-4">{star}★</span>
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-accent transition-all duration-500" 
                      style={{ width: `${(count / reviews.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-brand-navy w-4 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="flex flex-col gap-4">
          {reviews.map((review) => (
            <div key={review.id} className="flex flex-col gap-3 p-6 bg-gray-50/50 rounded-[24px] border border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-navy border border-gray-100 font-bold shadow-sm">
                    {review.author?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-brand-navy text-sm">
                      {review.author?.name} {review.author?.surname} 
                      <span className="text-gray-300 mx-2">·</span> 
                      <span className="text-gray-400 font-medium text-xs">Коментатор</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <StarFilled key={i} className={`text-[10px] ${i < review.rating ? 'text-yellow-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <span className="text-gray-400 text-[10px] font-bold">{dayjs(review.date).format('DD.MM.YYYY')}</span>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mt-1">{review.comment}</p>
            </div>
          ))}
          
          {reviews.length > 3 && (
             <button className="w-full py-4 text-brand-accent font-bold text-sm hover:underline transition-all">
                Показати більше відгуків
             </button>
          )}
        </div>
      ) : (
        <div className="py-12 text-center bg-gray-50 rounded-[24px] border border-dashed border-gray-200 text-gray-400 flex flex-col items-center gap-2">
          <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          <span>Наразі немає відгуків про цей автомобіль. Будьте першим!</span>
        </div>
      )}
    </div>
  );
};

export const CarDetailSkeleton = () => (
  <div className="w-full h-[400px] bg-white rounded-[32px] animate-pulse border border-gray-100" />
);

export const SectionSkeleton = () => (
  <div className="w-full h-[200px] bg-white rounded-[32px] animate-pulse border border-gray-100" />
);
