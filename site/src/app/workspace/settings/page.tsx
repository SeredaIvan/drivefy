'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Form, Input, Button, Spin, message } from 'antd';
import { SaveOutlined, CameraOutlined } from '@ant-design/icons';
import { useGetMyCompanyQuery, useUpdateCompanyMutation } from '@/services/features/companies.api';
import { getFullImageUrl } from '@/common/utils/image.utils';

export default function CompanySettingsPage() {
  const [form] = Form.useForm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const { data: companyData, isLoading } = useGetMyCompanyQuery();
  const [updateCompany, { isLoading: isSaving }] = useUpdateCompanyMutation();

  const company = companyData?.data;

  useEffect(() => {
    if (company) {
      form.setFieldsValue({
        name: company.name,
        address: company.address ?? '',
        phone: company.phone ?? '',
      });
      setLogoUrl(company.logoUrl);
      setLogoPreview(company.logoUrl ? getFullImageUrl(company.logoUrl) : null);
    }
  }, [company, form]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append('entity', 'companies');

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const res = await fetch(`${apiUrl}/files`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');

      const json = await res.json();
      // TransformInterceptor wraps the controller response in { data: { message, data: [{path}] } }
      const uploaded: string | undefined = json.data?.data?.[0]?.path;
      if (uploaded) {
        setLogoUrl(uploaded);
        setLogoPreview(getFullImageUrl(uploaded));
        message.success('Лого завантажено');
      }
    } catch {
      message.error('Помилка при завантаженні файлу');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (values: { name: string; address: string; phone: string }) => {
    if (!company?.id) return;
    try {
      await updateCompany({
        id: company.id,
        data: { name: values.name, address: values.address, phone: values.phone, logoUrl },
      }).unwrap();
      message.success('Налаштування збережено');
    } catch {
      message.error('Помилка при збереженні');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Налаштування компанії</h1>
        <p className="text-gray-500 mt-1">Керуйте публічною інформацією вашої компанії</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main form */}
        <div className="lg:col-span-2 bg-white rounded-[20px] p-8 shadow-sm border border-gray-100">
          <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false}>
            {/* Email — read-only */}
            <Form.Item label={<span className="font-semibold text-gray-500">Email компанії</span>}>
              <Input
                value={company?.email ?? '—'}
                disabled
                className="!bg-gray-50 !text-gray-400 !cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">Email неможливо змінити після реєстрації</p>
            </Form.Item>

            <Form.Item
              label={<span className="font-semibold text-brand-navy">Назва компанії</span>}
              name="name"
              rules={[{ required: true, message: "Назва обов'язкова" }]}
            >
              <Input placeholder="Наприклад: Best Cars Rent" size="large" />
            </Form.Item>

            <Form.Item
              label={<span className="font-semibold text-brand-navy">Адреса</span>}
              name="address"
            >
              <Input placeholder="м. Київ, вул. Центральна, 10" size="large" />
            </Form.Item>

            <Form.Item
              label={<span className="font-semibold text-brand-navy">Телефон</span>}
              name="phone"
            >
              <Input placeholder="+380..." size="large" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={isSaving}
              icon={<SaveOutlined />}
              size="large"
              className="mt-2"
            >
              Зберегти зміни
            </Button>
          </Form>
        </div>

        {/* Logo upload */}
        <div className="bg-white rounded-[20px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
          <h3 className="text-lg font-bold text-brand-navy">Логотип</h3>

          <div className="flex flex-col items-center gap-4">
            <div className="relative w-36 h-36 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden group">
              {logoPreview ? (
                <img src={logoPreview} alt="logo" className="object-contain w-full h-full p-3" />
              ) : (
                <span className="text-5xl font-bold text-brand-accent/20">
                  {company?.name?.charAt(0) ?? '?'}
                </span>
              )}
              {/* Overlay on hover */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <CameraOutlined className="text-white text-2xl" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />

            <Button
              onClick={() => fileInputRef.current?.click()}
              loading={uploading}
              icon={<CameraOutlined />}
              disabled={uploading}
            >
              {uploading ? 'Завантаження...' : 'Змінити лого'}
            </Button>

            <p className="text-xs text-gray-400 text-center leading-relaxed">
              PNG, JPG, WebP
              <br />
              Рекомендований розмір: 256×256 px
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
