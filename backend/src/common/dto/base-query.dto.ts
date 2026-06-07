import {
  ApiPage,
  ApiLimit,
  ApiSortBy,
  ApiSortOrder,
  ApiSearch,
} from '../decorators/query.decorators';

export class BaseQueryDto {
  @ApiPage()
  page?: number = 1;

  @ApiLimit()
  limit?: number = 10;

  @ApiSortBy()
  sortBy?: string;

  @ApiSortOrder()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';

  @ApiSearch()
  search?: string;
}
