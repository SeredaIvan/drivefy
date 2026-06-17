import type { SortOrder } from 'antd/es/table/interface';

export const getSortOrder = (
  currentSortBy: string | undefined,
  column: string,
  order?: string | string[],
): SortOrder | undefined => {
  if (currentSortBy !== column) return undefined;

  return order === 'ASC' ? 'ascend' : 'descend';
};
