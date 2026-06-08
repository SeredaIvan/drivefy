import { fetchWithAuth } from './base';
import { IRental } from "@common";
import { IPaginatedResponse } from "@common";
import { DEFAULT_PAGE_SIZE } from "@common";

export async function getRentals(queryParams: Record<string, any> = {}) {
  const data = await fetchWithAuth<IPaginatedResponse<IRental>>('/rentals', {
    query: queryParams,
    revalidate: 60,
    companySpecificTags: ['rentals', 'rentals-list'],
  });
  
  return data || { items: [], total: 0, page: queryParams.page, limit: queryParams.limit };
}
