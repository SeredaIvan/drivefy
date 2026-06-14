import { fetchWithAuth } from './base';
import { IPickupPoint, IGetPickupPointsQuery } from '../features/pickup-points.api';
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from '@common';
import { getServerSession } from './auth';

export async function getCompanyPickupPoints(
  query: IGetPickupPointsQuery,
): Promise<IPaginatedResponse<IPickupPoint>> {
  const data = await fetchWithAuth<IPaginatedResponse<IPickupPoint>>('/pickup-points/company', {
    query: query as any,
    revalidate: 0,
    companySpecificTags: ['pickup-points', 'pickup-points-list'],
  });

  return (
    data || { items: [], total: 0, page: Number(query.page) || 1, limit: Number(query.limit) || 10 }
  );
}

export async function getCompanyPickupPointsForMap(): Promise<ICollectionResponse<IPickupPoint>> {
  const data = await fetchWithAuth<ICollectionResponse<IPickupPoint>>(
    '/pickup-points/company/map',
    {
      revalidate: 0,
      companySpecificTags: ['pickup-points-map'],
    },
  );

  return data || { items: [], total: 0 };
}

export async function getPickupPointById(id: number): Promise<IPickupPoint | null> {
  const response = await fetchWithAuth<IApiResponse<IPickupPoint>>(`/pickup-points/${id}`, {
    revalidate: 60,
    tags: ['pickup-points', `pickup-point-${id}`],
  });

  return response?.data || null;
}
