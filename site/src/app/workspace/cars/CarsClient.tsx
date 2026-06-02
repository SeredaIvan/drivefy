'use client';

import React, { useState, useMemo } from 'react';
import { 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Select, 
  App, 
  Popconfirm,
  Typography,
  Tag,
  InputNumber,
  DatePicker,
  Divider,
  Tooltip,
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  CarOutlined,
  ToolOutlined,
  BulbOutlined,
  InfoCircleOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import localeData from 'dayjs/plugin/localeData';
import weekday from 'dayjs/plugin/weekday';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import weekYear from 'dayjs/plugin/weekYear';
import advancedFormat from 'dayjs/plugin/advancedFormat';

dayjs.extend(customParseFormat);
dayjs.extend(localeData);
dayjs.extend(weekday);
dayjs.extend(weekOfYear);
dayjs.extend(weekYear);
dayjs.extend(advancedFormat);
import { 
  useCreateCarMutation, 
  useUpdateCarMutation, 
  useDeleteCarMutation,
  useGetCarBrandsQuery,
  useGetCarModelsQuery,
  useGetCarTypesQuery,
  useGetFuelTypesQuery,
  useGetTransmissionTypesQuery,
  ICreateCarRequest,
} from '@/services/features/cars.api';
import { useGetCompanyPickupPointsQuery } from '@/services/features/pickup-points.api';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectCurrentUser } from '@/store/auth.slice';
import { IApiError, IPaginatedResponse } from '@/common/types/api';
import { ICar, CarStatus } from '@/common/types/cars';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@/common/types/workspace';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import { getSortOrder } from '@/common/utils/table.utils';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult, ColumnsType } from 'antd/es/table/interface';

import { BaseTable } from '@/components/ui/BaseTable';

const { Title } = Typography;
const { Option } = Select;

interface CarsClientProps {
  initialData: IPaginatedResponse<ICar>;
  searchParams: { [key: string]: string | string[] | undefined };
}

interface CarFormValues extends Omit<ICreateCarRequest, 'nextMaintenanceDate' | 'insuranceExpiryDate' | 'engineCapacity'> {
  nextMaintenanceDate?: Dayjs;
  insuranceExpiryDate?: Dayjs;
  engineCapacity?: number;
}

export default function CarsClient({ initialData, searchParams }: CarsClientProps) {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  const isOwner = useSelector(selectIsOwner);

  const [createCar, { isLoading: isCreating }] = useCreateCarMutation();
  const [updateCar, { isLoading: isUpdating }] = useUpdateCarMutation();
  const [deleteCar] = useDeleteCarMutation();

  const { data: brandsData } = useGetCarBrandsQuery();
  const brands = brandsData?.items || [];
  
  const { data: typesData } = useGetCarTypesQuery();
  const types = typesData?.items || [];

  const { data: fuelTypesData } = useGetFuelTypesQuery();
  const fuelTypes = fuelTypesData?.items || [];

  const { data: transmissionsData } = useGetTransmissionTypesQuery();
  const transmissions = transmissionsData?.items || [];
  
  // Fetch pickup points without pagination for the dropdown (assuming < 100 points)
  const { data: pickupPointsData } = useGetCompanyPickupPointsQuery({ limit: 100 });
  const pickupPoints = pickupPointsData?.items || [];

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInsuranceModalVisible, setIsInsuranceModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState<ICar | null>(null);
  const [form] = Form.useForm<CarFormValues>();
  const [insuranceForm] = Form.useForm();
  
  const selectedBrandId = Form.useWatch('brandId', form);
  const selectedStatus = Form.useWatch('status', form);
  
  const { data: modelsData } = useGetCarModelsQuery(selectedBrandId, { skip: !selectedBrandId });
  const models = modelsData?.items || [];

  const isInsuranceRequired = selectedStatus === CarStatus.AVAILABLE;

  const triggerRevalidation = async () => {
    await revalidateWorkspace(WorkspaceEntityType.CAR);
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
    updateUrl({ [key]: value || undefined, page: 1 });
  };

  const showModal = (car?: ICar) => {
    if (car) {
      setEditingCar(car);
      form.setFieldsValue({
        brandId: car.brandId,
        modelId: car.modelId,
        year: car.year,
        typeId: car.typeId,
        pickupPointId: car.pickupPointId,
        engineCapacity: parseFloat(car.engineCapacity),
        fuelTypeId: car.fuelTypeId,
        transmissionTypeId: car.transmissionTypeId,
        dailyPrice: car.dailyPrice,
        status: car.status,
        licensePlate: car.licensePlate,
        companyId: car.companyId,
        mileage: car.mileage,
        nextMaintenanceMileage: car.nextMaintenanceMileage,
        nextMaintenanceDate: car.nextMaintenanceDate ? dayjs(car.nextMaintenanceDate) : undefined,
        insuranceCompanyName: car.insuranceCompanyName,
        insurancePolicyNumber: car.insurancePolicyNumber,
        insuranceExpiryDate: car.insuranceExpiryDate ? dayjs(car.insuranceExpiryDate) : undefined,
      });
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
    insuranceForm.setFieldsValue({
      insuranceCompanyName: car.insuranceCompanyName,
      insurancePolicyNumber: car.insurancePolicyNumber,
      insuranceExpiryDate: car.insuranceExpiryDate ? dayjs(car.insuranceExpiryDate) : undefined,
    });
    setIsInsuranceModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsInsuranceModalVisible(false);
    setEditingCar(null);
    form.resetFields();
    insuranceForm.resetFields();
  };

  const onFinish = async (values: CarFormValues) => {
    try {
      // Format payload
      const payload: ICreateCarRequest = {
        ...values,
        dailyPrice: values.dailyPrice.toString(),
        companyId: user?.companyId || values.companyId,
        fuelTypeId: values.fuelTypeId,
        nextMaintenanceDate: values.nextMaintenanceDate && dayjs.isDayjs(values.nextMaintenanceDate) 
          ? values.nextMaintenanceDate.toISOString() 
          : (values.nextMaintenanceDate as unknown as string),
        insuranceExpiryDate: values.insuranceExpiryDate && dayjs.isDayjs(values.insuranceExpiryDate) 
          ? values.insuranceExpiryDate.toISOString() 
          : (values.insuranceExpiryDate as unknown as string),
      };
      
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
      const payload = {
        ...values,
        insuranceExpiryDate: values.insuranceExpiryDate ? dayjs(values.insuranceExpiryDate).toISOString() : undefined,
      };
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

  const getStatusColor = (status: CarStatus) => {
    switch (status) {
      case CarStatus.AVAILABLE: return 'green';
      case CarStatus.RENTED: return 'blue';
      case CarStatus.MAINTENANCE: return 'orange';
      case CarStatus.UNAVAILABLE: return 'red';
      default: return 'default';
    }
  };

  const columns: ColumnsType<ICar> = [
    {
      title: 'Авто',
      key: 'car',
      render: (_, record) => (
        <Space orientation="vertical" size={0}>
          <Space>
            <CarOutlined className="text-gray-400" />
            <span className="font-medium">
              {record.carBrand?.name} {record.carModel?.name}
            </span>
          </Space>
          <div className="flex gap-2 text-[10px] uppercase font-bold text-gray-400">
            <span>{record.licensePlate}</span>
            <span className="text-gray-300">|</span>
            <span>{record.fuelType?.name}</span>
            <span className="text-gray-300">|</span>
            <span>{record.transmissionType?.name}</span>
          </div>
        </Space>
      ),
    },
    {
      title: 'Пробіг',
      dataIndex: 'mileage',
      key: 'mileage',
      render: (m) => m ? `${m.toLocaleString()} км` : '0 км',
      sorter: (a, b) => (a.mileage || 0) - (b.mileage || 0),
    },
    {
      title: 'Рік',
      dataIndex: 'year',
      key: 'year',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'year', searchParams.sortOrder),
    },
    {
      title: 'Клас',
      dataIndex: ['type', 'name'],
      key: 'type',
    },
    {
      title: 'Ціна/день',
      dataIndex: 'dailyPrice',
      key: 'dailyPrice',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'dailyPrice', searchParams.sortOrder),
      render: (price) => `$${parseFloat(price).toFixed(0)}`
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: CarStatus) => (
        <Tag color={getStatusColor(status)}>
          {status.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Локація',
      dataIndex: ['pickupPoint', 'address'],
      key: 'pickupPoint',
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: ICar) => {
        const getInsuranceStatus = () => {
          if (!record.insurancePolicyNumber || !record.insuranceExpiryDate) {
            return { color: '#EF4444', text: 'Страховка відсутня', actionRequired: true }; // brand-warn
          }
          
          const expiry = dayjs(record.insuranceExpiryDate);
          const now = dayjs();
          
          if (expiry.isBefore(now, 'day')) {
            return { color: '#EF4444', text: 'Термін дії страховки закінчився', actionRequired: true }; // brand-warn
          }
          
          if (expiry.diff(now, 'month', true) <= 2) {
            return { color: '#F59E0B', text: `Страховка скоро закінчиться (${expiry.format('DD.MM.YYYY')})`, actionRequired: false }; // brand-accent-two
          }
          
          return { color: '#10B981', text: 'Страховка дійсна', actionRequired: false }; // Success green
        };

        const insStatus = getInsuranceStatus();

        const tooltipTitle = (
          <div className="flex flex-col gap-2 p-1">
            <span className="text-xs font-medium">{insStatus.text}</span>
            {insStatus.actionRequired && (
              <Button 
                type="primary" 
                size="small" 
                className="text-[10px] h-6 bg-brand-accent border-none hover:bg-brand-accent-two"
                onClick={(e) => {
                  e.stopPropagation();
                  showInsuranceModal(record);
                }}
              >
                Додати страховку
              </Button>
            )}
          </div>
        );

        return (
          <Space size="middle">
            <Tooltip title={tooltipTitle} color={insStatus.actionRequired ? '#0F1115' : undefined}>
              <div 
                className={`flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 ${insStatus.actionRequired ? 'animate-pulse' : ''}`}
                style={{ 
                  backgroundColor: insStatus.color, 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '10px',
                  boxShadow: insStatus.actionRequired 
                    ? '0 0 12px rgba(239, 68, 68, 0.4)' 
                    : '0 2px 4px rgba(0,0,0,0.1)'
                }}
                onClick={() => showInsuranceModal(record)}
              >
                <SafetyCertificateOutlined 
                  style={{ color: '#fff', fontSize: '18px' }} 
                />
              </div>
            </Tooltip>
            {isOwner && (
              <>
                <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
                <Popconfirm
                  title="Ви дійсно хочете видалити це авто?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="Так"
                  cancelText="Ні"
                >
                  <Button type="text" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Автомобілі</Title>
          <p className="text-gray-500">Керуйте автопарком вашої компанії</p>
        </div>
        {isOwner && (
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => showModal()}>
            Додати авто
          </Button>
        )}
      </div>

      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
        <div className="flex justify-between items-center flex-wrap gap-4 px-1">
          <Space size="middle" className="flex-wrap">
            <Input.Search 
              placeholder="Пошук (номер, марка, модель)" 
              onSearch={handleSearch}
              defaultValue={searchParams.search as string}
              className="w-64"
              allowClear
            />
            <Select 
              placeholder="Статус" 
              className="w-32"
              allowClear
              onChange={(v) => handleFilterChange('status', v)}
              defaultValue={searchParams.status as string}
            >
              {Object.values(CarStatus).map(status => (
                <Option key={status} value={status}>{status.toUpperCase()}</Option>
              ))}
            </Select>
            <Select 
              placeholder="Марка" 
              className="w-40"
              allowClear
              onChange={(v) => handleFilterChange('brandId', v)}
              defaultValue={searchParams.brandId ? Number(searchParams.brandId) : undefined}
            >
              {brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
            </Select>
            <Select 
              placeholder="Клас авто" 
              className="w-40"
              allowClear
              onChange={(v) => handleFilterChange('typeId', v)}
              defaultValue={searchParams.typeId ? Number(searchParams.typeId) : undefined}
            >
              {types.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
            </Select>
            <Select 
              placeholder="Паливо" 
              className="w-32"
              allowClear
              onChange={(v) => handleFilterChange('fuelTypeId', v)}
              defaultValue={searchParams.fuelTypeId ? Number(searchParams.fuelTypeId) : undefined}
            >
              {fuelTypes.map(f => <Option key={f.id} value={f.id}>{f.name}</Option>)}
            </Select>
            <Select 
              placeholder="Коробка" 
              className="w-40"
              allowClear
              onChange={(v) => handleFilterChange('transmissionTypeId', v)}
              defaultValue={searchParams.transmissionTypeId ? Number(searchParams.transmissionTypeId) : undefined}
            >
              {transmissions.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
            </Select>
          </Space>
        </div>
      </div>

      <BaseTable 
        columns={columns} 
        dataSource={initialData.items} 
        rowKey="id" 
        onChange={handleTableChange}
        total={initialData.total}
        currentPage={Number(searchParams.page) || 1}
        pageSize={Number(searchParams.limit) || DEFAULT_PAGE_SIZE}
      />

      {/* Main Car Modal */}
      <Modal
        title={editingCar ? 'Редагувати авто' : 'Додати авто'}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        destroyOnHidden
        width={500}
        centered
        styles={{
          body: { padding: '16px 0 0 0' }
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ 
            status: CarStatus.AVAILABLE,
            fuelTypeId: 1,
            transmissionTypeId: 2,
            mileage: 0
          }}
          className="flex flex-col gap-4 px-6 pb-6"
        >
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
            <div className="flex gap-3">
              <Form.Item name="licensePlate" label="Держ. номер" rules={[{ required: true }]} className="m-0 flex-1">
                <Input placeholder="AA1234BB" />
              </Form.Item>
              <Form.Item name="status" label="Статус" rules={[{ required: true }]} className="m-0 flex-1">
                <Select>
                  {Object.values(CarStatus).map(s => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </div>
            <Form.Item name="mileage" label="Пробіг (км)" className="m-0">
              <InputNumber placeholder="0" className="w-full" min={0} />
            </Form.Item>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-2 flex-1">
              <Form.Item name="brandId" label="Марка" rules={[{ required: true, message: 'Оберіть марку' }]} className="m-0 flex-1">
                <Select placeholder="Марка" showSearch optionFilterProp="children">
                  {brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="modelId" label="Модель" rules={[{ required: true, message: 'Оберіть модель' }]} className="m-0 flex-1">
                <Select placeholder="Модель" showSearch optionFilterProp="children" disabled={!selectedBrandId}>
                  {models.map(m => <Option key={m.id} value={m.id}>{m.name}</Option>)}
                </Select>
              </Form.Item>
            </div>
            <Form.Item name="year" label="Рік" rules={[{ required: true, message: 'Вкажіть рік' }]} className="m-0 w-[80px]">
              <InputNumber placeholder="Рік" className="w-full" min={1900} max={2030} />
            </Form.Item>
          </div>

          <div className="flex gap-3 mt-2">
            <Form.Item name="pickupPointId" label="Локація" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Точка видачі">
                {pickupPoints.map(p => <Option key={p.id} value={p.id}>{p.name || p.address}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="typeId" label="Клас" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Клас авто">
                {types.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
              </Select>
            </Form.Item>
          </div>

          <div className="flex gap-3 mt-2">
            <Form.Item name="fuelTypeId" label="Паливо" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Паливо">
                {fuelTypes.map(f => <Option key={f.id} value={f.id}>{f.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="transmissionTypeId" label="Коробка" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Коробка">
                {transmissions.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="engineCapacity" label="Об'єм (л)" className="m-0 w-[80px]">
              <InputNumber placeholder="2.0" className="w-full" step={0.1} min={0} />
            </Form.Item>
          </div>

          {(editingCar || isInsuranceRequired) && (
            <>
              {editingCar && (
                <>
                  <Divider titlePlacement="left" className="m-0">
                    <Space>
                      <ToolOutlined />
                      <span className="text-sm font-medium">Технічне обслуговування (ТО)</span>
                    </Space>
                  </Divider>

                  <div className="bg-brand-accent-two/5 p-4 rounded-xl border border-brand-accent-two/20 flex flex-col gap-3">
                    <div className="flex gap-3">
                      <Form.Item name="nextMaintenanceMileage" label="Планове ТО (пробіг)" className="m-0 flex-1">
                        <InputNumber placeholder="Наприклад: 60000" className="w-full" min={0} />
                      </Form.Item>
                      <Form.Item name="nextMaintenanceDate" label="Планове ТО (дата)" className="m-0 flex-1">
                        <DatePicker placeholder="Оберіть дату" className="w-full" format="DD.MM.YYYY" />
                      </Form.Item>
                    </div>
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => message.info('Функціонал додавання запису в історію ТО буде реалізовано в наступних оновленнях')}
                      className="mt-1"
                    >
                      Додати запис про проведене ТО
                    </Button>
                  </div>
                </>
              )}

              <Divider titlePlacement="left" className="m-0">
                <Space>
                  <SafetyCertificateOutlined />
                  <span className="text-sm font-medium">Страхування {isInsuranceRequired && <span className="text-brand-warn">*</span>}</span>
                </Space>
              </Divider>

              <div className={`${isInsuranceRequired ? 'bg-brand-accent/5' : 'bg-gray-50/50'} p-4 rounded-xl border ${isInsuranceRequired ? 'border-brand-accent/20' : 'border-gray-100'} flex flex-col gap-3`}>
                <Form.Item 
                  name="insuranceCompanyName" 
                  label="Страхова компанія" 
                  className="m-0"
                  rules={[{ required: isInsuranceRequired, message: 'Вкажіть страхову компанію' }]}
                >
                  <Input placeholder="Наприклад: ARX, ТАС" />
                </Form.Item>
                <div className="flex gap-3">
                  <Form.Item 
                    name="insurancePolicyNumber" 
                    label="Номер полісу" 
                    className="m-0 flex-1"
                    rules={[{ required: isInsuranceRequired, message: 'Вкажіть номер полісу' }]}
                  >
                    <Input placeholder="AA/1234567" />
                  </Form.Item>
                  <Form.Item 
                    name="insuranceExpiryDate" 
                    label="Дійсний до" 
                    className="m-0 flex-1"
                    rules={[
                      { required: isInsuranceRequired, message: 'Вкажіть дату закінчення' },
                      { 
                        validator: (_, value) => {
                          if (isInsuranceRequired && value && dayjs(value).isBefore(dayjs(), 'day')) {
                            return Promise.reject('Страховка має бути дійсною (не простроченою)');
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                  >
                    <DatePicker placeholder="Оберіть дату" className="w-full" format="DD.MM.YYYY" />
                  </Form.Item>
                </div>
              </div>
            </>
          )}

          <div className="flex items-center justify-between mt-4">
            <Form.Item name="dailyPrice" label="Ціна в день ($)" rules={[{ required: true }]} className="m-0 w-[120px]">
              <InputNumber className="w-full" min={1} />
            </Form.Item>
            
            <div className="flex gap-2 items-end">
              <Button onClick={handleCancel}>Скасувати</Button>
              <Button type="primary" htmlType="submit" loading={isCreating || isUpdating}>
                {editingCar ? 'Зберегти' : 'Додати'}
              </Button>
            </div>
          </div>
        </Form>
      </Modal>

      {/* Insurance-only Modal */}
      <Modal
        title={
          <Space>
            <SafetyCertificateOutlined className="text-brand-accent" />
            <span>Керування страховкою: {editingCar?.carBrand?.name} {editingCar?.carModel?.name}</span>
          </Space>
        }
        open={isInsuranceModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={450}
        centered
      >
        <Form
          form={insuranceForm}
          layout="vertical"
          onFinish={onInsuranceFinish}
          className="pt-4"
        >
          <div className="bg-brand-accent/5 p-5 rounded-2xl border border-brand-accent/20 flex flex-col gap-4">
             <Form.Item 
              name="insuranceCompanyName" 
              label="Страхова компанія" 
              className="m-0"
              rules={[{ required: true, message: 'Вкажіть страхову компанію' }]}
            >
              <Input placeholder="Наприклад: ARX, ТАС" size="large" />
            </Form.Item>
            
            <Form.Item 
              name="insurancePolicyNumber" 
              label="Номер полісу" 
              className="m-0"
              rules={[{ required: true, message: 'Вкажіть номер полісу' }]}
            >
              <Input placeholder="AA/1234567" size="large" />
            </Form.Item>
            
            <Form.Item 
              name="insuranceExpiryDate" 
              label="Дійсний до" 
              className="m-0"
              rules={[
                { required: true, message: 'Вкажіть дату закінчення' },
                { 
                  validator: (_, value) => {
                    if (value && dayjs(value).isBefore(dayjs(), 'day')) {
                      return Promise.reject('Страховка має бути дійсною (не простроченою)');
                    }
                    return Promise.resolve();
                  }
                }
              ]}
            >
              <DatePicker placeholder="Оберіть дату" className="w-full" format="DD.MM.YYYY" size="large" />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button onClick={handleCancel} size="large">Скасувати</Button>
            <Button type="primary" htmlType="submit" loading={isUpdating} size="large">
              Зберегти страховку
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
