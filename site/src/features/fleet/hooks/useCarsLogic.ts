import { useState, useMemo } from 'react';
import { Form, App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsOwner } from '@/store/auth.slice';
import { 
  useCreateCarMutation, 
  useUpdateCarMutation, 
  useDeleteCarMutation,
  useGetCarBrandsQuery,
  useGetCarModelsQuery,
  useGetCarTypesQuery,
  useGetFuelTypesQuery,
  useGetTransmissionTypesQuery,
} from '../api/cars.api';
import { useGetCompanyPickupPointsQuery } from '@/services/features/pickup-points.api';
import { CarService } from '../services/car.service';
import { ICar, CarStatus } from '@/common/types/cars';
import { IApiError } from '@/common/types/api';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@/common/types/workspace';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const useCarsLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  const isOwner = useSelector(selectIsOwner);

  const [createCar, { isLoading: isCreating }] = useCreateCarMutation();
  const [updateCar, { isLoading: isUpdating }] = useUpdateCarMutation();
  const [deleteCar] = useDeleteCarMutation();

  // Reference data queries
  const { data: brandsData } = useGetCarBrandsQuery();
  const brands = brandsData?.items || [];
  
  const { data: typesData } = useGetCarTypesQuery();
  const types = typesData?.items || [];

  const { data: fuelTypesData } = useGetFuelTypesQuery();
  const fuelTypes = fuelTypesData?.items || [];

  const { data: transmissionsData } = useGetTransmissionTypesQuery();
  const transmissions = transmissionsData?.items || [];
  
  const { data: pickupPointsData } = useGetCompanyPickupPointsQuery({ limit: 100 });
  const pickupPoints = pickupPointsData?.items || [];

  // Local UI state
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInsuranceModalVisible, setIsInsuranceModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState<ICar | null>(null);
  const [form] = Form.useForm();
  const [insuranceForm] = Form.useForm();
  
  const selectedBrandId = Form.useWatch('brandId', form);
  const selectedStatus = Form.useWatch('status', form);
  
  const { data: modelsData } = useGetCarModelsQuery(selectedBrandId, { skip: !selectedBrandId });
  const models = modelsData?.items || [];

  const isInsuranceRequired = selectedStatus === CarStatus.AVAILABLE;

  const triggerRevalidation = async () => {
    await revalidateWorkspace(WorkspaceEntityType.CAR);
  };

  const updateUrl = (params: Record<string, string | number | boolean | undefined | any[]>) => {
    const newParams = new URLSearchParams(currentSearchParams.toString());
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        newParams.delete(key);
      } else if (Array.isArray(value)) {
        newParams.delete(key);
        value.forEach(v => {
          if (v !== undefined && v !== '') {
            newParams.append(key, v.toString());
          }
        });
      } else {
        newParams.set(key, value.toString());
      }
    });
    router.push(`${pathname}?${newParams.toString()}`);
  };

  const handleTableChange = (
    pagination: TablePaginationConfig, 
    _filters: any, 
    sorter: SorterResult<ICar> | SorterResult<ICar>[]
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (Array.isArray(s.field) ? s.field.join('.') : (s.field as string)) : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => {
    updateUrl({ search: value, page: 1 });
  };

  const handleFilterChange = (key: string, value: any) => {
    updateUrl({ [key]: value, page: 1 });
  };

  const showModal = (car?: ICar) => {
    if (car) {
      setEditingCar(car);
      form.setFieldsValue(CarService.formatCarForForm(car));
    } else {
      setEditingCar(null);
      form.resetFields();
      if (user?.companyId) {
        form.setFieldValue('companyId', user.companyId);
      }
    }
    setIsModalVisible(true);
  };

  const showInsuranceModal = (car: ICar) => {
    setEditingCar(car);
    insuranceForm.setFieldsValue(CarService.formatCarForForm(car));
    setIsInsuranceModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsInsuranceModalVisible(false);
    setEditingCar(null);
    form.resetFields();
    insuranceForm.resetFields();
  };

  const onFinish = async (values: any) => {
    try {
      const payload = CarService.formatCarPayload(values, user?.companyId);
      
      if (editingCar) {
        await updateCar({ id: editingCar.id, body: payload }).unwrap();
        message.success('Авто оновлено');
      } else {
        await createCar(payload).unwrap();
        message.success('Авто додано');
      }
      handleCancel();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при збереженні');
    }
  };

  const onInsuranceFinish = async (values: any) => {
    if (!editingCar) return;
    try {
      const payload = CarService.formatCarPayload(values);
      await updateCar({ id: editingCar.id, body: payload }).unwrap();
      message.success('Страховку оновлено');
      handleCancel();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при збереженні страховки');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCar(id).unwrap();
      message.success('Видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  return {
    state: {
      isModalVisible,
      isInsuranceModalVisible,
      isCreating,
      isUpdating,
      editingCar,
      isInsuranceRequired,
      selectedBrandId,
      selectedStatus,
      user,
      isOwner,
    },
    data: {
      brands,
      models,
      types,
      fuelTypes,
      transmissions,
      pickupPoints,
    },
    forms: {
      form,
      insuranceForm,
    },
    handlers: {
      showModal,
      showInsuranceModal,
      handleCancel,
      onFinish,
      onInsuranceFinish,
      handleDelete,
      handleSearch,
      handleFilterChange,
      handleTableChange,
    }
  };
};
