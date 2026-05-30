import { fetchWithAuth } from './base';

export async function getPopularCarsByCity(cityId: number) {
  const data = await fetchWithAuth<any[]>('/cars/popular', {
    query: { cityId },
    revalidate: 3600,
    tags: ['cars'],
  });
  
  return data || [];
}
