import { fetchWithAuth } from './base';

export async function getPopularCities(limit = 5) {
  const data = await fetchWithAuth<any[]>('/cities/popular', {
    query: { limit },
    revalidate: 86400,
    tags: ['cities'],
  });
  
  return data || [];
}

export async function getAllCities() {
  const data = await fetchWithAuth<any[]>('/cities', {
    revalidate: 86400,
    tags: ['cities'],
  });
  
  return data || [];
}
