import { useState } from 'react';
import { App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsOwner } from '@/store/auth.slice';
import {
  useUpdateRentalMutation,
  useCancelRentalMutation,
  useCompleteRentalMutation,
  useConfirmRentalMutation,
  useRejectRentalMutation,
  useIssueRentalMutation,
  useReturnRentalMutation,
} from '../api/rentals.api';
import { IRental, formatApiError } from '@common';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@common';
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
  const [confirmRental, { isLoading: isConfirming }] = useConfirmRentalMutation();
  const [rejectRental, { isLoading: isRejecting }] = useRejectRentalMutation();
  const [issueRental, { isLoading: isIssuing }] = useIssueRentalMutation();
  const [returnRental, { isLoading: isReturning }] = useReturnRentalMutation();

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
    sorter: SorterResult<IRental> | SorterResult<IRental>[],
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order
        ? Array.isArray(s.field)
          ? s.field.join('.')
          : (s.field as string)
        : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => updateUrl({ search: value, page: 1 });
  const handleStatusFilter = (value: string) => updateUrl({ status: value || undefined, page: 1 });
  const handleCarFilter = (value: string) => updateUrl({ carId: value || undefined, page: 1 });

  const showDetails = (rental: IRental) => {
    setSelectedRental(rental);
    setIsModalVisible(true);
  };

  const closeDetails = () => {
    setIsModalVisible(false);
    setSelectedRental(null);
  };

  const handleAction = async (
    action: 'cancel' | 'complete' | 'confirm' | 'reject' | 'issue' | 'return',
    id: number,
  ) => {
    try {
      if (action === 'cancel') {
        await cancelRental(id).unwrap();
        message.success('Оренду скасовано');
      } else if (action === 'complete') {
        await completeRental(id).unwrap();
        message.success('Оренду успішно завершено');
      } else if (action === 'confirm') {
        await confirmRental(id).unwrap();
        message.success('Бронь підтверджено');
      } else if (action === 'reject') {
        await rejectRental(id).unwrap();
        message.success('Бронь відхилено');
      } else if (action === 'issue') {
        await issueRental(id).unwrap();
        message.success('Авто видано клієнту');
      } else if (action === 'return') {
        await returnRental(id).unwrap();
        message.success('Повернення підтверджено');
      }

      closeDetails();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при виконанні дії'));
    }
  };

  return {
    state: {
      isModalVisible,
      selectedRental,
      isOwner,
      user,
      isLoading:
        isUpdating ||
        isCancelling ||
        isCompleting ||
        isConfirming ||
        isRejecting ||
        isIssuing ||
        isReturning,
    },
    handlers: {
      showDetails,
      closeDetails,
      handleAction,
      handleSearch,
      handleStatusFilter,
      handleCarFilter,
      handleTableChange,
    },
  };
};
