import { fetchWithAuth } from './base';

// Homepage stats are cached on the Next.js server for 1 day (86400s). They
// change slowly and are public, so a daily ISR window is plenty.
const ONE_DAY = 60 * 60 * 24;

type CountResponse = { data: { count: number } };
type AverageResponse = { data: { average: number; satisfiedPercent: number } };

export async function getCarsCount(): Promise<number> {
  const res = await fetchWithAuth<CountResponse>('/cars/count', {
    revalidate: ONE_DAY,
    tags: ['stats', 'stats-cars'],
  });
  return res?.data?.count ?? 0;
}

export async function getCitiesCount(): Promise<number> {
  const res = await fetchWithAuth<CountResponse>('/cities/count', {
    revalidate: ONE_DAY,
    tags: ['stats', 'stats-cities'],
  });
  return res?.data?.count ?? 0;
}

export async function getCompaniesCount(): Promise<number> {
  const res = await fetchWithAuth<CountResponse>('/companies/count', {
    revalidate: ONE_DAY,
    tags: ['stats', 'stats-companies'],
  });
  return res?.data?.count ?? 0;
}

export async function getReviewsAverage(): Promise<{ average: number; satisfiedPercent: number }> {
  const res = await fetchWithAuth<AverageResponse>('/reviews/average', {
    revalidate: ONE_DAY,
    tags: ['stats', 'stats-reviews'],
  });
  return res?.data ?? { average: 0, satisfiedPercent: 0 };
}
