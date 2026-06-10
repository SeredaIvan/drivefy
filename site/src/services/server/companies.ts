import { fetchWithAuth } from './base';
import { ICompany } from '@common';
import { IApiResponse } from "@common";

export async function getCompanyById(id: number): Promise<ICompany | null> {
  const response = await fetchWithAuth<IApiResponse<ICompany>>(`/companies/${id}`, {
    revalidate: 3600,
    tags: [`company-${id}`],
  });

  return response?.data || null;
}
