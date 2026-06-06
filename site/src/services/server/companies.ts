import { fetchWithAuth } from './base';
import { ICompany } from '@/features/auth/api/companies.api';
import { IApiResponse } from '@/common/types/api';

export async function getCompanyById(id: number): Promise<ICompany | null> {
  const response = await fetchWithAuth<IApiResponse<ICompany>>(`/companies/${id}`, {
    revalidate: 3600,
    tags: [`company-${id}`],
  });

  return response?.data || null;
}
