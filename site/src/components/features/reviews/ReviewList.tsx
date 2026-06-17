'use client';

import React from 'react';
import { IReview } from '@/services/server/reviews';
import { StarDisplay } from './StarDisplay';
import { ReviewCard } from './ReviewCard';

interface ReviewListProps {
  reviews: IReview[];
  targetId?: string | number;
  type?: 'car' | 'company';
}

export const ReviewList: React.FC<ReviewListProps> = ({ reviews, targetId, type = 'car' }) => {
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  const emptyMessage =
    type === 'car'
      ? 'Наразі немає відгуків про цей автомобіль. Будьте першим!'
      : 'Наразі немає відгуків про цю компанію.';

  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h3 className="text-[24px] font-bold text-brand-navy">Рейтинги та відгуки</h3>

        {reviews.length > 0 && (
          <div className="flex items-center gap-6 bg-gray-50 px-6 py-4 rounded-2xl">
            <div className="flex flex-col items-center">
              <span className="text-[32px] font-extrabold text-brand-navy leading-none">
                {averageRating}
              </span>
              <div className="mt-1">
                <StarDisplay rating={Number(averageRating)} size={16} />
              </div>
              <span className="text-[10px] text-gray-400 font-bold uppercase mt-1">
                {reviews.length} відгуків
              </span>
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
                  <span className="text-[10px] font-bold text-brand-navy w-4 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="flex flex-col gap-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}

          {reviews.length > 3 && (
            <button className="w-full py-4 text-brand-accent font-bold text-sm hover:underline transition-all">
              Показати більше відгуків
            </button>
          )}
        </div>
      ) : (
        <div className="py-12 text-center bg-gray-50 rounded-[24px] border border-dashed border-gray-200 text-gray-400 flex flex-col items-center gap-2">
          <svg
            className="w-12 h-12 opacity-20"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
          <span>{emptyMessage}</span>
        </div>
      )}
    </div>
  );
};
