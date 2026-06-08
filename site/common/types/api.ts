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

export interface IApiError {
  data?: {
    message: string;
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
