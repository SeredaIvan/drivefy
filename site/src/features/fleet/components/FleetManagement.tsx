'use client';

import React, { useState } from 'react';
import {
  Button,
  Modal,
  Form,
  Input,
  Select,
  Typography,
  Space,
  InputNumber,
  DatePicker,
  Divider,
  Upload,
  Switch,
} from 'antd';
import {
  PlusOutlined,
  CarOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useCarsLogic } from '../hooks/useCarsLogic';
import { FleetTable } from './FleetTable';
import { FleetFilterPanel } from './FleetFilterPanel';
import { CarDetailsModal } from './CarDetailsModal';
import { MaintenanceModal } from './MaintenanceModal';
import { CarExpenseModal } from './CarExpenseModal';
import { CarStatus, ExpenseCategory } from '@common';
import { IPaginatedResponse } from '@common';
import { ICar } from '@common';

const { Title } = Typography;
const { Option } = Select;

interface FleetManagementProps {
  initialData: IPaginatedResponse<ICar>;
  searchParams: any;
}

export const FleetManagement: React.FC<FleetManagementProps> = ({ initialData, searchParams }) => {
  const { state, data, forms, handlers } = useCarsLogic();

  const {
    canManage,
    editingCar,
    isModalVisible,
    isDetailsModalVisible,
    isMaintenanceModalVisible,
    isInsuranceModalVisible,
    isCreating,
    isUpdating,
    isCreatingMaintenance,
    isUploadingImages,
    isInsuranceRequired,
    selectedBrandId,
  } = state;
  const { form, insuranceForm, maintenanceForm } = forms;
  const {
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
  } = handlers;

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [expenseModal, setExpenseModal] = useState<{ car: ICar; category: ExpenseCategory } | null>(
    null,
  );

  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handlePreview = async (file: any) => {
    setPreviewImage(file.url || file.thumbUrl);
    setPreviewOpen(true);
  };

  const customUploadRequest = async (options: any) => {
    const { file, onSuccess, onError } = options;
    const formData = new FormData();
    formData.append('entity', 'cars');
    formData.append('files', file);

    try {
      const result = await handlers.uploadCarImages(formData).unwrap();
      // Ensure the response is properly attached so formatCarPayload can find it
      onSuccess(result, file);
    } catch (error) {
      onError(error);
    }
  };

  const imagesList = Form.useWatch('images', forms.form);
  const uploadButton = (
    <div>
      <UploadOutlined />
      <div style={{ marginTop: 8 }}>Додати фото</div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Автомобілі</Title>
          <p className="text-gray-500">Керуйте автопарком вашої компанії</p>
        </div>
        {canManage && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => handlers.showModal()}
          >
            Додати авто
          </Button>
        )}
      </div>

      <FleetFilterPanel
        searchParams={searchParams}
        brands={data.brands}
        cities={data.cities}
        types={data.types}
        fuelTypes={data.fuelTypes}
        transmissions={data.transmissions}
        onSearch={handlers.handleSearch}
        onFilterChange={handlers.handleFilterChange}
      />

      <FleetTable
        data={initialData.items}
        total={initialData.total}
        searchParams={searchParams}
        canManage={canManage}
        onEdit={handlers.showModal}
        onDelete={handlers.handleDelete}
        onInsuranceEdit={handlers.showInsuranceModal}
        onDetails={handlers.showDetailsModal}
        onAddExpense={(car, category) => setExpenseModal({ car, category })}
        onChange={handlers.handleTableChange}
      />

      <CarExpenseModal
        car={expenseModal?.car ?? null}
        category={expenseModal?.category ?? ExpenseCategory.OTHER}
        open={!!expenseModal}
        onClose={() => setExpenseModal(null)}
      />

      <CarDetailsModal
        car={state.editingCar}
        isOpen={state.isDetailsModalVisible}
        onClose={handlers.handleCancel}
        onEdit={handlers.showModal}
        onInsuranceEdit={handlers.showInsuranceModal}
        onAddMaintenance={handlers.showMaintenanceModal}
        canManage={canManage}
      />

      <MaintenanceModal
        car={state.editingCar}
        isOpen={state.isMaintenanceModalVisible}
        onClose={handlers.handleCancel}
        form={forms.maintenanceForm}
        onFinish={handlers.onMaintenanceFinish}
        isSubmitting={state.isCreatingMaintenance}
      />

      {/* Main Car Modal */}
      <Modal
        title={state.editingCar ? 'Редагувати авто' : 'Додати авто'}
        open={state.isModalVisible}
        onCancel={handlers.handleCancel}
        footer={null}
        destroyOnHidden
        width={500}
        centered
        styles={{ body: { padding: '16px 0 0 0' } }}
      >
        <Form
          form={forms.form}
          layout="vertical"
          onFinish={handlers.onFinish}
          initialValues={{
            status: CarStatus.AVAILABLE,
            fuelTypeId: 1,
            transmissionTypeId: 2,
            mileage: 0,
            seatsCount: 5,
            engineCapacity: 2.0,
          }}
          className="flex flex-col gap-4 px-6 pb-6"
        >
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col gap-3">
            <div className="flex gap-3">
              <Form.Item
                name="licensePlate"
                label="Держ. номер"
                rules={[{ required: true }]}
                className="m-0 flex-1"
              >
                <Input placeholder="AA1234BB" />
              </Form.Item>
              <Form.Item
                name="status"
                label="Статус"
                rules={[{ required: true }]}
                className="m-0 flex-1"
              >
                <Select>
                  {Object.values(CarStatus).map((s) => (
                    <Option key={s} value={s}>
                      {s}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <Form.Item name="mileage" label="Пробіг (км)" className="m-0">
              <InputNumber placeholder="0" className="w-full" min={0} />
            </Form.Item>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-2 flex-1">
              <Form.Item
                name="brandId"
                label="Марка"
                rules={[{ required: true, message: 'Оберіть марку' }]}
                className="m-0 flex-1"
              >
                <Select placeholder="Марка" showSearch optionFilterProp="label">
                  {data.brands.map((b) => (
                    <Option key={b.id} value={b.id} label={b.name}>
                      <Space>
                        {b.logoUrl && (
                          <img src={b.logoUrl} alt={b.name} className="w-5 h-5 object-contain" />
                        )}
                        <span>{b.name}</span>
                      </Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="modelId"
                label="Модель"
                rules={[{ required: true, message: 'Оберіть модель' }]}
                className="m-0 flex-1"
              >
                <Select
                  placeholder="Модель"
                  showSearch
                  optionFilterProp="children"
                  disabled={!state.selectedBrandId}
                >
                  {data.models.map((m) => (
                    <Option key={m.id} value={m.id}>
                      {m.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <Form.Item
              name="year"
              label="Рік"
              rules={[{ required: true, message: 'Вкажіть рік' }]}
              className="m-0 w-[80px]"
            >
              <InputNumber placeholder="Рік" className="w-full" min={1900} max={2030} />
            </Form.Item>
          </div>

          <Divider titlePlacement="left" className="m-0 my-2">
            <Space>
              <CarOutlined />
              <span className="text-sm font-medium">Фотографії авто</span>
            </Space>
          </Divider>

          <Form.Item
            name="images"
            valuePropName="fileList"
            getValueFromEvent={normFile}
            className="m-0"
          >
            <Upload
              listType="picture-card"
              multiple
              customRequest={customUploadRequest}
              onPreview={handlePreview}
              accept="image/*"
            >
              {(imagesList?.length || 0) >= 8 ? null : uploadButton}
            </Upload>
          </Form.Item>

          <Modal
            open={previewOpen}
            title="Перегляд фото"
            footer={null}
            onCancel={() => setPreviewOpen(false)}
            centered
          >
            <img
              alt="Car preview"
              style={{ width: '100%', borderRadius: '8px' }}
              src={previewImage}
            />
          </Modal>

          <div className="flex gap-3 mt-2">
            <Form.Item
              name="pickupPointId"
              label="Локація"
              rules={[{ required: true }]}
              className="m-0 flex-1"
            >
              <Select placeholder="Точка видачі">
                {data.pickupPoints.map((p) => (
                  <Option key={p.id} value={p.id}>
                    {p.name || p.address}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="typeId"
              label="Клас"
              rules={[{ required: true }]}
              className="m-0 flex-1"
            >
              <Select placeholder="Клас авто">
                {data.types.map((t) => (
                  <Option key={t.id} value={t.id}>
                    {t.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
            <Form.Item
              name="fuelTypeId"
              label="Паливо"
              rules={[{ required: true }]}
              className="m-0 flex-1"
            >
              <Select placeholder="Паливо">
                {data.fuelTypes.map((f) => (
                  <Option key={f.id} value={f.id}>
                    {f.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="transmissionTypeId"
              label="Коробка"
              rules={[{ required: true }]}
              className="m-0 flex-1"
            >
              <Select placeholder="Коробка">
                {data.transmissions.map((t) => (
                  <Option key={t.id} value={t.id}>
                    {t.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="engineCapacity" label="Об'єм (л)" className="m-0 w-full">
              <InputNumber placeholder="2.0" className="w-full" step={0.1} min={0} />
            </Form.Item>
            <Form.Item
              name="seatsCount"
              label="Місць"
              rules={[{ required: true }]}
              className="m-0 w-full"
            >
              <InputNumber placeholder="5" className="w-full" min={1} max={100} />
            </Form.Item>
          </div>

          <div className="flex gap-3 mt-2">
            <Form.Item name="color" label="Колір" className="m-0 flex-1">
              <Input placeholder="Наприклад: Чорний, Білий" />
            </Form.Item>
          </div>

          <div className="flex items-center justify-between gap-3 mt-3 bg-gray-50/60 p-3 rounded-xl border border-gray-100">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-brand-navy">Ручне підтвердження броні</span>
              <span className="text-xs text-gray-400">
                Клієнт оплачує лише після підтвердження компанією
              </span>
            </div>
            <Form.Item
              name="manualConfirmation"
              valuePropName="checked"
              initialValue={false}
              className="m-0"
            >
              <Switch />
            </Form.Item>
          </div>

          {(state.editingCar || state.isInsuranceRequired) && (
            <>
              {state.editingCar && (
                <>
                  <Divider titlePlacement="left" className="m-0">
                    <Space>
                      <ToolOutlined />
                      <span className="text-sm font-medium">Технічне обслуговування (ТО)</span>
                    </Space>
                  </Divider>

                  <div className="bg-brand-accent-two/5 p-4 rounded-xl border border-brand-accent-two/20 flex flex-col gap-3">
                    <div className="flex gap-3">
                      <Form.Item
                        name="nextMaintenanceMileage"
                        label="Планове ТО (пробіг)"
                        className="m-0 flex-1"
                      >
                        <InputNumber placeholder="Наприклад: 60000" className="w-full" min={0} />
                      </Form.Item>
                      <Form.Item
                        name="nextMaintenanceDate"
                        label="Планове ТО (дата)"
                        className="m-0 flex-1"
                      >
                        <DatePicker
                          placeholder="Оберіть дату"
                          className="w-full"
                          format="DD.MM.YYYY"
                        />
                      </Form.Item>
                    </div>
                  </div>
                </>
              )}

              <Divider titlePlacement="left" className="m-0">
                <Space>
                  <SafetyCertificateOutlined />
                  <span className="text-sm font-medium">
                    Страхування{' '}
                    {state.isInsuranceRequired && <span className="text-brand-warn">*</span>}
                  </span>
                </Space>
              </Divider>

              <div
                className={`${state.isInsuranceRequired ? 'bg-brand-accent/5' : 'bg-gray-50/50'} p-4 rounded-xl border ${state.isInsuranceRequired ? 'border-brand-accent/20' : 'border-gray-100'} flex flex-col gap-3`}
              >
                <Form.Item
                  name="insuranceCompanyName"
                  label="Страхова компанія"
                  className="m-0"
                  rules={[
                    { required: state.isInsuranceRequired, message: 'Вкажіть страхову компанію' },
                  ]}
                >
                  <Input placeholder="Наприклад: ARX, ТАС" />
                </Form.Item>
                <div className="flex gap-3">
                  <Form.Item
                    name="insurancePolicyNumber"
                    label="Номер полісу"
                    className="m-0 flex-1"
                    rules={[
                      { required: state.isInsuranceRequired, message: 'Вкажіть номер полісу' },
                    ]}
                  >
                    <Input placeholder="AA/1234567" />
                  </Form.Item>
                  <Form.Item
                    name="insuranceExpiryDate"
                    label="Дійсний до"
                    className="m-0 flex-1"
                    rules={[
                      { required: state.isInsuranceRequired, message: 'Вкажіть дату закінчення' },
                      {
                        validator: (_, value) => {
                          import('dayjs').then((dayjs) => {
                            if (
                              state.isInsuranceRequired &&
                              value &&
                              dayjs.default(value).isBefore(dayjs.default(), 'day')
                            ) {
                              return Promise.reject('Страховка має бути дійсною (не простроченою)');
                            }
                            return Promise.resolve();
                          });
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <DatePicker placeholder="Оберіть дату" className="w-full" format="DD.MM.YYYY" />
                  </Form.Item>
                </div>
              </div>
            </>
          )}

          <div className="flex items-center justify-between mt-4">
            <Form.Item
              name="dailyPrice"
              label="Ціна в день ($)"
              rules={[{ required: true }]}
              className="m-0 w-[120px]"
            >
              <InputNumber className="w-full" min={1} />
            </Form.Item>

            <div className="flex gap-2 items-end">
              <Button onClick={handlers.handleCancel}>Скасувати</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={state.isCreating || state.isUpdating || state.isUploadingImages}
                disabled={state.isUploadingImages}
              >
                {state.editingCar ? 'Зберегти' : 'Додати'}
              </Button>
            </div>
          </div>
        </Form>
      </Modal>

      {/* Insurance Modal */}
      <Modal
        title={
          <Space>
            <SafetyCertificateOutlined className="text-brand-accent" />
            <span>
              Керування страховкою: {state.editingCar?.carBrand?.name}{' '}
              {state.editingCar?.carModel?.name}
            </span>
          </Space>
        }
        open={state.isInsuranceModalVisible}
        onCancel={handlers.handleCancel}
        footer={null}
        width={450}
        centered
      >
        <Form
          form={forms.insuranceForm}
          layout="vertical"
          onFinish={handlers.onInsuranceFinish}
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
                    import('dayjs').then((dayjs) => {
                      if (value && dayjs.default(value).isBefore(dayjs.default(), 'day')) {
                        return Promise.reject('Страховка має бути дійсною (не простроченою)');
                      }
                    });
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <DatePicker
                placeholder="Оберіть дату"
                className="w-full"
                format="DD.MM.YYYY"
                size="large"
              />
            </Form.Item>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button onClick={handlers.handleCancel} size="large">
              Скасувати
            </Button>
            <Button type="primary" htmlType="submit" loading={state.isUpdating} size="large">
              Зберегти страховку
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
