'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IRegisterRequest, IApiError } from '@/common/types/api';
import { UserRole } from '@/common/constants/roles';
import { useRegisterMutation } from '@/services/features/auth.api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Паролі не співпадають');
      return;
    }

    try {
      const { confirmPassword: _, ...data } = formData;

      await register({
        ...data,
        role: UserRole.CLIENT
      }).unwrap();

      router.push('/login');
    } catch (err: unknown) {
      const apiError = err as IApiError;
      setError(apiError?.data?.message || 'Помилка при реєстрації. Перевірте дані.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-brand-light-gray p-4 py-12">
      <div className="w-full max-w-[650px] bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 md:p-10">
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-[32px] font-bold text-brand-navy mb-2">
            Створити акаунт
          </h1>
          <p className="text-gray-500 text-center">
            Приєднуйтесь до Drivefy та керуйте поїздками легко
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <h3 className="text-lg font-bold text-brand-navy border-b pb-2">Особисті дані</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Ім'я"
              name="name"
              placeholder="Іван"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <Input
              label="Прізвище"
              name="surname"
              placeholder="Іванов"
              value={formData.surname}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="example@mail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Номер телефону"
              name="phone"
              type="tel"
              placeholder="+380..."
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <h3 className="text-lg font-bold text-brand-navy border-b pb-2 mt-4">Безпека</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Пароль"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <Input
              label="Підтвердіть пароль"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <div className="bg-brand-warn/5 border border-brand-warn/20 text-brand-warn text-[14px] px-4 py-3 rounded-[8px] font-medium">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            isLoading={isLoading}
            className="w-full h-[56px] text-[18px] font-bold mt-4"
          >
            Зареєструватися
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-500">
            Вже маєте акаунт?{' '}
            <Link 
              href="/login" 
              className="text-brand-accent font-bold hover:underline"
            >
              Увійти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
