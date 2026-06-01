'use client';

import React, { useState, useEffect } from 'react';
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
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  CarOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { 
  useCreateCarMutation, 
  useUpdateCarMutation, 
  useDeleteCarMutation,
  useGetCarBrandsQuery,
  useGetCarModelsQuery,
  useGetCarTypesQuery,
  ICreateCarRequest,
} from '@/services/features/cars.api';
import { useGetCompanyPickupPointsQuery } from '@/services/features/pickup-points.api';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectCurrentUser } from '@/store/auth.slice';
import { IApiError, IPaginatedResponse } from '@/common/types/api';
import { ICar, CarStatus, FuelType, TransmissionType } from '@/common/types/cars';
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
  
  // Fetch pickup points without pagination for the dropdown (assuming < 100 points)
  const { data: pickupPointsData } = useGetCompanyPickupPointsQuery({ limit: 100 });
  const pickupPoints = pickupPointsData?.items || [];

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState<ICar | null>(null);
  const [form] = Form.useForm<ICreateCarRequest>();
  
  const selectedBrandId = Form.useWatch('brandId', form);
  const { data: modelsData } = useGetCarModelsQuery(selectedBrandId, { skip: !selectedBrandId });
  const models = modelsData?.items || [];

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
        fuelType: car.fuelType,
        transmissionType: car.transmissionType,
        dailyPrice: car.dailyPrice,
        status: car.status,
        licensePlate: car.licensePlate,
        companyId: car.companyId,
        mileage: car.mileage,
        nextMaintenanceMileage: car.nextMaintenanceMileage,
        nextMaintenanceDate: car.nextMaintenanceDate ? dayjs(car.nextMaintenanceDate) : undefined,
      } as any);
    } else {
      setEditingCar(null);
      form.resetFields();
      if (user?.companyId) {
        form.setFieldValue('companyId', user.companyId);
      }
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingCar(null);
    form.resetFields();
  };

  const onFinish = async (values: ICreateCarRequest) => {
    try {
      // Format payload
      const payload = {
        ...values,
        dailyPrice: values.dailyPrice.toString(),
        companyId: user?.companyId || values.companyId,
        nextMaintenanceDate: values.nextMaintenanceDate ? dayjs(values.nextMaintenanceDate).toISOString() : undefined,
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
        <Space direction="vertical" size={0}>
          <Space>
            <CarOutlined className="text-gray-400" />
            <span className="font-medium">
              {record.carBrand?.name} {record.carModel?.name}
            </span>
          </Space>
          <span className="text-xs text-gray-400">{record.licensePlate}</span>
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
      render: (_: unknown, record: ICar) => (
        <Space size="middle">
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
      ),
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
            fuelType: FuelType.PETROL,
            transmissionType: TransmissionType.AUTOMATIC,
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
              <Form.Item name="brandId" rules={[{ required: true }]} className="m-0 flex-1">
                <Select placeholder="Марка" showSearch optionFilterProp="children">
                  {brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="modelId" rules={[{ required: true }]} className="m-0 flex-1">
                <Select placeholder="Модель" showSearch optionFilterProp="children" disabled={!selectedBrandId}>
                  {models.map(m => <Option key={m.id} value={m.id}>{m.name}</Option>)}
                </Select>
              </Form.Item>
            </div>
            <Form.Item name="year" rules={[{ required: true }]} className="m-0 w-[80px]">
              <InputNumber placeholder="Рік" className="w-full" min={1990} max={2030} />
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
            <Form.Item name="fuelType" label="Паливо" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Паливо">
                {Object.values(FuelType).map(f => <Option key={f} value={f}>{f}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="transmissionType" label="Коробка" rules={[{ required: true }]} className="m-0 flex-1">
              <Select placeholder="Коробка">
                {Object.values(TransmissionType).map(t => <Option key={t} value={t}>{t}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="engineCapacity" label="Об'єм (л)" className="m-0 w-[80px]">
              <InputNumber placeholder="2.0" className="w-full" step={0.1} min={0} />
            </Form.Item>
          </div>

          {editingCar && (
            <>
              <Divider orientation="left" className="m-0">
                <Space>
                  <ToolOutlined />
                  <span className="text-sm font-medium">Технічне обслуговування (ТО)</span>
                </Space>
              </Divider>

              <div className="bg-orange-50/30 p-4 rounded-xl border border-orange-100 flex flex-col gap-3">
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
    </div>
  );
}
