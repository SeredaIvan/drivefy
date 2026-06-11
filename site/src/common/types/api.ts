import { UserRole } from '@common/enums';
import { IUser } from './users';

export interface IApiResponse<T> {
  data: T;
  message?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  user: IUser;
  access_token?: string;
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

export interface ICreateCompanyRequest {
  name: string;
  description?: string;
  website?: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface IRegisterBusinessRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
  company: ICreateCompanyRequest;
}

export interface ICreateEmployeeRequest extends IRegisterRequest {
  pickupPointId?: number;
}

export interface ICollectionResponse<T> {
  items: T[];
  total: number;
}

export interface IPaginatedResponse<T> extends ICollectionResponse<T> {
  page: number;
  limit: number;
}

export interface IApiError {
  data?: {
    message: string | string[];
    statusCode: number;
  };
  status: number;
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
