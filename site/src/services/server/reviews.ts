import { fetchWithAuth } from './base';
import { ICollectionResponse } from '@/common/types/api';

export interface IReview {
  id: number;
  rating: number;
  comment: string;
  date: string;
  author?: {
    name: string;
    surname: string;
  };
}

export async function getReviewsByCarId(carId: string) {
  const data = await fetchWithAuth<ICollectionResponse<IReview>>('/reviews', {
    query: { carId },
    revalidate: 60,
    tags: [`reviews-car-${carId}`],
  });
  
  return data?.items || [];
}
