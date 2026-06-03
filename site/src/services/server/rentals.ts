import { fetchWithAuth } from './base';
import { IRental } from '@/common/types/rentals';
import { IPaginatedResponse } from '@/common/types/api';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';

export async function getRentals(queryParams: Record<string, any> = {}) {
  const data = await fetchWithAuth<IPaginatedResponse<IRental>>('/rentals', {
    query: queryParams,
    revalidate: 60,
    companySpecificTags: ['rentals', 'rentals-list'],
  });
  
  return data || { items: [], total: 0, page: queryParams.page, limit: queryParams.limit };
}
