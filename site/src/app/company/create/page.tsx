'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateCompanyMutation } from '@/services/features/companies.api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/store/auth.slice';
import { IApiError } from '@/common/types/api';

export default function CreateCompanyPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');
  
  const router = useRouter();
  const user = useSelector(selectCurrentUser);
  const [createCompany, { isLoading }] = useCreateCompanyMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await createCompany(formData).unwrap();
      // After success, the USER tag is invalidated, so profile will refresh
      // and show the user as OWNER with companyId.
      router.push('/');
    } catch (err: unknown) {
      const apiError = err as IApiError;
      setError(apiError?.data?.message || 'Помилка при створенні компанії');
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h1 className="text-2xl font-bold text-brand-navy mb-4">Будь ласка, увійдіть в акаунт</h1>
        <Button link="/login">Увійти</Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-brand-light-gray p-4 py-12">
      <div className="w-full max-w-[550px] bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 md:p-10">
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-[32px] font-bold text-brand-navy mb-2">
            Зареєструвати компанію
          </h1>
          <p className="text-gray-500 text-center">
            Станьте партнером Drivefy та керуйте власним автопарком
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            label="Назва компанії"
            name="name"
            placeholder="Наприклад: Best Cars Rent"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Input
            label="Email компанії"
            name="email"
            type="email"
            placeholder="office@company.com"
            value={formData.email}
            onChange={handleChange}
          />

          <Input
            label="Контактний телефон"
            name="phone"
            type="tel"
            placeholder="+380..."
            value={formData.phone}
            onChange={handleChange}
          />

          <Input
            label="Юридична адреса"
            name="address"
            placeholder="м. Київ, вул. Центральна, 10"
            value={formData.address}
            onChange={handleChange}
          />

          {error && (
            <div className="bg-red-50 border border-red-100 text-brand-warn text-[14px] px-4 py-3 rounded-[8px] font-medium">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            isLoading={isLoading}
            className="w-full h-[56px] text-[18px] font-bold mt-4"
          >
            Створити компанію
          </Button>
        </form>
      </div>
    </div>
  );
}
