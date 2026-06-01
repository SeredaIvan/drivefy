import { IUserQuery } from '../features/users.api';
import { IPaginatedResponse } from '@/common/types/api';
import { IEmployee } from '@/common/types/users';
import { fetchWithAuth } from './base';

export async function getCompanyEmployees(query: IUserQuery): Promise<IPaginatedResponse<IEmployee>> {
  const data = await fetchWithAuth<IPaginatedResponse<IEmployee>>('/users/company-employees', {
    query,
    companySpecificTags: ['employees', 'employees-list'],
  });

  return data || { items: [], total: 0, page: Number(query.page) || 1, limit: Number(query.limit) || 10 };
}
