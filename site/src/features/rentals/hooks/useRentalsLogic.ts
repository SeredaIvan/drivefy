import { useState } from 'react';
import { App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsOwner } from '@/store/auth.slice';
import { 
  useGetRentalsQuery, 
  useUpdateRentalMutation, 
  useCancelRentalMutation,
  useCompleteRentalMutation 
} from '../api/rentals.api';
import { IRental, RentalStatus } from '@/common/types/rentals';
import { IApiError } from '@/common/types/api';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@/common/types/workspace';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const useRentalsLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  const isOwner = useSelector(selectIsOwner);

  const [updateRental, { isLoading: isUpdating }] = useUpdateRentalMutation();
  const [cancelRental, { isLoading: isCancelling }] = useCancelRentalMutation();
  const [completeRental, { isLoading: isCompleting }] = useCompleteRentalMutation();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedRental, setSelectedRental] = useState<IRental | null>(null);

  const triggerRevalidation = async () => {
    await revalidateWorkspace(WorkspaceEntityType.RENTAL);
  };

  const updateUrl = (params: Record<string, string | number | boolean | undefined>) => {
    const newParams = new URLSearchParams(currentSearchParams.toString());
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, value.toString());
      }
    });
    router.push(`${pathname}?${newParams.toString()}`);
  };

  const handleTableChange = (
    pagination: TablePaginationConfig, 
    _filters: any, 
    sorter: SorterResult<IRental> | SorterResult<IRental>[]
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (Array.isArray(s.field) ? s.field.join('.') : (s.field as string)) : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => updateUrl({ search: value, page: 1 });
  const handleStatusFilter = (value: string) => updateUrl({ status: value || undefined, page: 1 });

  const showDetails = (rental: IRental) => {
    setSelectedRental(rental);
    setIsModalVisible(true);
  };

  const closeDetails = () => {
    setIsModalVisible(false);
    setSelectedRental(null);
  };

  const handleAction = async (action: 'cancel' | 'complete' | 'approve', id: number) => {
    try {
      if (action === 'cancel') {
        await cancelRental(id).unwrap();
        message.success('Оренду скасовано');
      } else if (action === 'complete') {
        await completeRental(id).unwrap();
        message.success('Оренду успішно завершено');
      } else if (action === 'approve') {
        await updateRental({ id, body: { status: RentalStatus.ACTIVE } }).unwrap();
        message.success('Оренду підтверджено та активовано');
      }
      
      closeDetails();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при виконанні дії');
    }
  };

  return {
    state: {
      isModalVisible,
      selectedRental,
      isOwner,
      user,
      isLoading: isUpdating || isCancelling || isCompleting,
    },
    handlers: {
      showDetails,
      closeDetails,
      handleAction,
      handleSearch,
      handleStatusFilter,
      handleTableChange,
    }
  };
};
