import { fetchWithAuth } from './base';
import { ICar } from '@/common/types/cars';
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from '@/common/types/api';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import { getServerSession } from './auth';

export async function getPopularCarsByCity(cityId: number) {
  const data = await fetchWithAuth<ICollectionResponse<ICar>>(`/cars/popular/city/${cityId}`, {
    revalidate: 3600,
    tags: ['cars'],
  });
  
  return data?.items || [];
}

export async function getCars(params: Record<string, any> = {}) {
  const session = await getServerSession();
  
  const queryParams = {
    page: params.page || 1,
    limit: params.limit || DEFAULT_PAGE_SIZE,
    companyId: params.companyId || session?.companyId,
    ...params,
  };

  const data = await fetchWithAuth<IPaginatedResponse<ICar>>('/cars', {
    query: queryParams,
    revalidate: 60,
    companySpecificTags: ['cars', 'cars-list'],
  });
  
  return data || { items: [], total: 0, page: queryParams.page, limit: queryParams.limit };
}

export async function getCarById(id: string): Promise<ICar | null> {
  const response = await fetchWithAuth<IApiResponse<ICar>>(`/cars/${id}`, {
    revalidate: 60,
    tags: ['cars', `car-${id}`],
  });
  
  return response?.data || null;
}
