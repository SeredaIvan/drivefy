'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '@/store/auth.slice';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useRegisterLogic } from '../hooks/useRegisterLogic';

export const BusinessRegisterForm: React.FC = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { handleRegisterBusiness, handleCreateCompany, isLoading } = useRegisterLogic();

  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    companyAddress: '',
    companyEmail: '',
    companyPhone: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isAuthenticated) {
      handleCreateCompany({
        name: formData.companyName,
        address: formData.companyAddress,
        email: formData.companyEmail,
        phone: formData.companyPhone,
      });
    } else {
      if (formData.password !== formData.confirmPassword) {
        setError('Паролі не співпадають');
        return;
      }

      handleRegisterBusiness({
        name: formData.name,
        surname: formData.surname,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        company: {
          name: formData.companyName,
          address: formData.companyAddress,
          email: formData.companyEmail,
          phone: formData.companyPhone,
        }
      });
    }
  };

  return (
    <div className="w-full max-w-[750px] bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 md:p-10">
      <div className="flex flex-col items-center mb-8">
        <h1 className="text-[32px] font-bold text-brand-navy mb-2 text-center">
          {isAuthenticated ? 'Створити компанію' : 'Реєстрація партнера'}
        </h1>
        <p className="text-gray-500 text-center">
          {isAuthenticated 
            ? 'Заповніть дані вашої компанії, щоб почати роботу' 
            : 'Створіть акаунт власника та зареєструйте свою компанію'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {!isAuthenticated && (
          <>
            <h3 className="text-lg font-bold text-brand-navy border-b pb-2">Особисті дані власника</h3>
            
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
                placeholder="owner@example.com"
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
          </>
        )}

        <h3 className="text-lg font-bold text-brand-navy border-b pb-2 mt-4">Дані компанії</h3>
        <div className="flex flex-col gap-5 bg-brand-accent/5 p-5 rounded-2xl border border-brand-accent/20">
          <Input
            label="Назва компанії"
            name="companyName"
            placeholder="Наприклад: Luxury Cars Rent"
            value={formData.companyName}
            onChange={handleChange}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Email компанії"
              name="companyEmail"
              placeholder="office@company.com"
              value={formData.companyEmail}
              onChange={handleChange}
            />
            <Input
              label="Телефон компанії"
              name="companyPhone"
              placeholder="+380..."
              value={formData.companyPhone}
              onChange={handleChange}
            />
          </div>
          <Input
            label="Юридична адреса"
            name="companyAddress"
            placeholder="м. Київ, вул. Центральна, 1"
            value={formData.companyAddress}
            onChange={handleChange}
          />
        </div>

        {!isAuthenticated && (
          <>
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
          </>
        )}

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
          {isAuthenticated ? 'Створити компанію' : 'Зареєструватись та створити компанію'}
        </Button>
      </form>

      {!isAuthenticated && (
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
      )}
    </div>
  );
};
