import { fetchWithAuth } from './base';
import { IPickupPoint, IGetPickupPointsQuery } from '../features/pickup-points.api';
import { IPaginatedResponse } from '@/common/types/api';

export async function getCompanyPickupPoints(query: IGetPickupPointsQuery): Promise<IPaginatedResponse<IPickupPoint>> {
  const data = await fetchWithAuth<IPaginatedResponse<IPickupPoint>>('/pickup-points/company', {
    query: query as any,
    companySpecificTags: ['pickup-points'],
    revalidate: 0,
  });

  return data || { items: [], total: 0, page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
}

export async function getCompanyPickupPointsForMap(): Promise<IPickupPoint[]> {
  const data = await fetchWithAuth<IPickupPoint[]>('/pickup-points/company/map', {
    companySpecificTags: ['pickup-points-map'],
    revalidate: 0,
  });

  return data || [];
}
