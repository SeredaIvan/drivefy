import { useState, useMemo } from 'react';
import { Form, App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/store/auth.slice';
import { usePermission, Permission } from '@/common/permissions';
import {
  useCreateCarMutation,
  useUpdateCarMutation,
  useDeleteCarMutation,
  useGetCarBrandsQuery,
  useGetCarModelsQuery,
  useGetCarTypesQuery,
  useGetFuelTypesQuery,
  useGetTransmissionTypesQuery,
  useCreateMaintenanceRecordMutation,
  useUploadCarImagesMutation,
} from '../api/cars.api';
import {
  useGetCompanyPickupPointsQuery,
  useGetCitiesQuery,
} from '@/services/features/pickup-points.api';
import { CarService } from '../services/car.service';
import { ICar, CarStatus } from '@common';
import { formatApiError } from '@common';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@common';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const useCarsLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  // Owner + admin may manage the fleet (create/edit/delete cars); employees
  // keep operational access (insurance, ТО, expenses) handled elsewhere.
  const canManage = usePermission(Permission.MANAGE_FLEET);

  const [createCar, { isLoading: isCreating }] = useCreateCarMutation();
  const [updateCar, { isLoading: isUpdating }] = useUpdateCarMutation();
  const [deleteCar] = useDeleteCarMutation();
  const [createMaintenance, { isLoading: isCreatingMaintenance }] =
    useCreateMaintenanceRecordMutation();
  const [uploadCarImages, { isLoading: isUploadingImages }] = useUploadCarImagesMutation();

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

  const { data: citiesData } = useGetCitiesQuery();
  const cities = citiesData?.items || [];

  // Local UI state
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInsuranceModalVisible, setIsInsuranceModalVisible] = useState(false);
  const [isDetailsModalVisible, setIsDetailsModalVisible] = useState(false);
  const [isMaintenanceModalVisible, setIsMaintenanceModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState<ICar | null>(null);
  const [form] = Form.useForm();
  const [insuranceForm] = Form.useForm();
  const [maintenanceForm] = Form.useForm();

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
        value.forEach((v) => {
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
    sorter: SorterResult<ICar> | SorterResult<ICar>[],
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

  const showDetailsModal = (car: ICar) => {
    setEditingCar(car);
    setIsDetailsModalVisible(true);
  };

  const showMaintenanceModal = (car: ICar) => {
    setEditingCar(car);
    maintenanceForm.resetFields();
    setIsMaintenanceModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsInsuranceModalVisible(false);
    setIsDetailsModalVisible(false);
    setIsMaintenanceModalVisible(false);
    setEditingCar(null);
    form.resetFields();
    insuranceForm.resetFields();
    maintenanceForm.resetFields();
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
      message.error(formatApiError(err, 'Помилка при збереженні'));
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
      message.error(formatApiError(err, 'Помилка при збереженні страховки'));
    }
  };

  const onMaintenanceFinish = async (values: any) => {
    if (!editingCar) return;
    try {
      const [start, end] = values.dates || [];
      if (!start || !end) {
        message.error('Оберіть дати ТО');
        return;
      }

      await createMaintenance({
        carId: editingCar.id,
        dateStart: start.toISOString(),
        dateEnd: end.toISOString(),
        description: values.description,
        cost: values.cost.toString(),
      }).unwrap();

      message.success('Запис ТО успішно створено');
      handleCancel();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при створенні ТО'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCar(id).unwrap();
      message.success('Видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при видаленні'));
    }
  };

  return {
    state: {
      isModalVisible,
      isInsuranceModalVisible,
      isDetailsModalVisible,
      isMaintenanceModalVisible,
      isCreating,
      isUpdating,
      isCreatingMaintenance,
      isUploadingImages,
      editingCar,
      isInsuranceRequired,
      selectedBrandId,
      selectedStatus,
      user,
      canManage,
    },
    data: {
      brands,
      models,
      types,
      fuelTypes,
      transmissions,
      pickupPoints,
      cities,
    },
    forms: {
      form,
      insuranceForm,
      maintenanceForm,
    },
    handlers: {
      showModal,
      showInsuranceModal,
      showDetailsModal,
      showMaintenanceModal,
      handleCancel,
      onFinish,
      onInsuranceFinish,
      onMaintenanceFinish,
      handleDelete,
      handleSearch,
      handleFilterChange,
      handleTableChange,
      uploadCarImages,
    },
  };
};
