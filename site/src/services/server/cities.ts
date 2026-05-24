export const getServerUrl = () => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export async function getPopularCities(limit = 5) {
  const res = await fetch(`${getServerUrl()}/cities/popular?limit=${limit}`, {
    next: { revalidate: 3600, tags: ['cities'] }, // ISR 1 hour
  });
  
  if (!res.ok) return [];
  return res.json();
}

export async function getAllCities() {
  const res = await fetch(`${getServerUrl()}/cities`, {
    next: { revalidate: 3600, tags: ['cities'] },
  });
  
  if (!res.ok) return [];
  return res.json();
}
