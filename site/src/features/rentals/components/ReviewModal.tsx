'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { useCreateReviewMutation, useUpdateReviewMutation, IReview } from '../api/reviews.api';

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
}

const StarRating: React.FC<StarRatingProps> = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="text-3xl transition-transform hover:scale-110 focus:outline-none"
          aria-label={`${star} зірок`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="w-8 h-8"
            fill={(hovered || value) >= star ? '#F59E0B' : 'none'}
            stroke={(hovered || value) >= star ? '#F59E0B' : '#D1D5DB'}
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
        </button>
      ))}
    </div>
  );
};

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  rentalId: number;
  carId: string;
  existingReview?: IReview;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  open,
  onClose,
  rentalId,
  carId,
  existingReview,
}) => {
  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [comment, setComment] = useState(existingReview?.comment ?? '');
  const [ratingError, setRatingError] = useState('');

  const [createReview, { isLoading: isCreating }] = useCreateReviewMutation();
  const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation();
  const isLoading = isCreating || isUpdating;

  useEffect(() => {
    if (open) {
      setRating(existingReview?.rating ?? 0);
      setComment(existingReview?.comment ?? '');
      setRatingError('');
    }
  }, [open, existingReview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      setRatingError('Оберіть оцінку');
      return;
    }
    setRatingError('');

    try {
      if (existingReview) {
        await updateReview({
          id: existingReview.id,
          body: { rating, comment: comment || undefined },
        }).unwrap();
      } else {
        await createReview({ carId, rentalId, rating, comment: comment || undefined }).unwrap();
      }
      onClose();
    } catch {
      // errors handled by RTK Query
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-brand-navy">
            {existingReview ? 'Редагувати відгук' : 'Написати відгук'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            aria-label="Закрити"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[14px] font-semibold text-brand-navy ml-1">Оцінка</span>
            <StarRating
              value={rating}
              onChange={(v) => {
                setRating(v);
                setRatingError('');
              }}
            />
            {ratingError && (
              <span className="text-[12px] font-medium text-brand-warn ml-1">{ratingError}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold text-brand-navy ml-1">
              Коментар <span className="font-normal text-gray-400">(необов&apos;язково)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Поділіться враженнями від поїздки..."
              className="w-full px-4 py-3 bg-white border-2 border-brand-accent-two rounded-[8px] text-brand-navy text-[16px] placeholder:text-gray-400 focus:border-brand-accent focus:outline-none transition-all duration-300 resize-none"
            />
          </div>

          <div className="flex gap-3 mt-1">
            <Button
              type="button"
              onClick={onClose}
              className="bg-gray-100 text-brand-navy hover:bg-gray-200 hover:opacity-100 flex-1"
            >
              Скасувати
            </Button>
            <Button type="submit" isLoading={isLoading} className="flex-1">
              {existingReview ? 'Зберегти' : 'Надіслати'}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
