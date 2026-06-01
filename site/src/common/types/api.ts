import { IUser } from './users';
import { UserRole } from '../constants/roles';

export interface IApiResponse<T> {
  data: T;
}

export interface ICollectionResponse<T> {
  items: T[];
  total: number;
}

export interface IPaginatedResponse<T> extends ICollectionResponse<T> {
  page: number;
  limit: number;
}

export interface IPaginatedQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface ISearchQuery extends IPaginatedQuery {
  search?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  user: IUser;
  access_token?: string;
}

export interface IRegisterBusinessRequest extends IRegisterRequest {
  company: ICreateCompanyRequest;
}

export interface IRegisterRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
  role?: UserRole;
  companyId?: number;
}

export interface ICreateEmployeeRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password?: string;
  role?: UserRole;
}

export interface IUpdateEmployeeRequest extends Partial<ICreateEmployeeRequest> {
  id: number;
}

export interface ICreateCompanyRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
}

export interface IApiError {
  data?: {
    message: string;
    statusCode: number;
  };
  status: number;
}
