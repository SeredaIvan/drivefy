'use client';

import React from 'react';
import { IReview } from '@/services/server/reviews';
import { StarDisplay } from './StarDisplay';
import dayjs from 'dayjs';

interface ReviewCardProps {
  review: IReview;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  return (
    <div className="flex flex-col gap-3 p-6 bg-gray-50/50 rounded-[24px] border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-navy border border-gray-100 font-bold shadow-sm shrink-0">
            {review.author?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-bold text-brand-navy text-sm leading-none">
              {review.author?.name} {review.author?.surname}
              <span className="text-gray-300 mx-2">·</span>
              <span className="text-gray-400 font-medium text-xs">Коментатор</span>
            </span>
            <StarDisplay rating={review.rating} size={14} />
          </div>
        </div>
        <span className="text-gray-400 text-[10px] font-bold shrink-0">
          {dayjs(review.date).format('DD.MM.YYYY')}
        </span>
      </div>
      {review.comment && (
        <p className="text-gray-600 text-sm leading-relaxed mt-1">{review.comment}</p>
      )}
    </div>
  );
};
