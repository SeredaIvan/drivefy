import { fetchWithAuth } from './base';
import { ICollectionResponse } from '@/common/types/api';

export async function getPopularCities(limit = 5) {
  const data = await fetchWithAuth<ICollectionResponse<any>>('/cities/popular', {
    query: { limit },
    revalidate: 86400,
    tags: ['cities'],
  });
  
  return data?.items || [];
}

export async function getAllCities() {
  const data = await fetchWithAuth<ICollectionResponse<any>>('/cities', {
    revalidate: 86400,
    tags: ['cities'],
  });
  
  return data?.items || [];
}
