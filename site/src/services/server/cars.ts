import { getServerUrl } from './cities';

export async function getPopularCarsByCity(cityId: number) {
  const res = await fetch(`${getServerUrl()}/cars/popular?cityId=${cityId}`, {
    next: { revalidate: 3600, tags: ['cars'] },
  });
  
  if (!res.ok) return [];
  return res.json();
}
