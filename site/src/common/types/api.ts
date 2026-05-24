export interface IPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  user: {
    id: number;
    email: string;
    role: string;
    name?: string;
    surname?: string;
    phone?: string;
    companyId?: number;
  };
}

export interface IRegisterRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
  companyId?: number;
}

export interface ICreateCompanyRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
}
