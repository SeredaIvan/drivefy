import { fetchWithAuth } from './base';
import { ICar } from "@common";
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from "@common";
import { DEFAULT_PAGE_SIZE } from "@common";
import { getServerSession } from './auth';

// Homepage: globally popular cars, no company scoping
export async function getPopularCars(limit = 6) {
  const data = await fetchWithAuth<IPaginatedResponse<ICar>>('/cars', {
    query: { popularSort: 'viewsCount', limit, page: 1, status: 'available' },
    revalidate: 600,
    tags: ['cars'],
  });

  return data?.items || [];
}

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
