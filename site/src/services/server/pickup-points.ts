import { fetchWithAuth } from './base';
import { IPickupPoint, IGetPickupPointsQuery } from '../features/pickup-points.api';
import { IPaginatedResponse, ICollectionResponse } from '@/common/types/api';
import { getServerSession } from './auth';

export async function getCompanyPickupPoints(query: IGetPickupPointsQuery): Promise<IPaginatedResponse<IPickupPoint>> {
  const data = await fetchWithAuth<IPaginatedResponse<IPickupPoint>>('/pickup-points/company', {
    query: query as any,
    revalidate: 0,
    companySpecificTags: ['pickup-points', 'pickup-points-list'],
  });

  return data || { items: [], total: 0, page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
}

export async function getCompanyPickupPointsForMap(): Promise<ICollectionResponse<IPickupPoint>> {
  const data = await fetchWithAuth<ICollectionResponse<IPickupPoint>>('/pickup-points/company/map', {
    revalidate: 0,
    companySpecificTags: ['pickup-points-map'],
  });

  return data || { items: [], total: 0 };
}
