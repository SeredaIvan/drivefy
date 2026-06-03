'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useLoginLogic } from '../hooks/useLoginLogic';

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { handleLogin, isLoading } = useLoginLogic();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin({ email, password });
  };

  return (
    <div className="w-full max-w-[450px] bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 md:p-10">
      <div className="flex flex-col items-center mb-10">
        <h1 className="text-[32px] font-bold text-brand-navy mb-2">
          З поверненням!
        </h1>
        <p className="text-gray-500 text-center">
          Увійдіть у свій акаунт, щоб продовжити
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Input
          label="Email"
          type="email"
          placeholder="example@mail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[14px] font-semibold text-brand-navy">
              Пароль
            </label>
            <Link 
              href="/forgot-password" 
              className="text-[12px] text-brand-accent hover:underline font-medium"
            >
              Забули пароль?
            </Link>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button 
          type="submit" 
          isLoading={isLoading}
          className="w-full h-[56px] text-[18px] font-bold mt-2"
        >
          Увійти
        </Button>
      </form>

      <div className="mt-10 pt-8 border-t border-gray-100 text-center">
        <p className="text-gray-500">
          Ще не маєте акаунту?{' '}
          <Link 
            href="/register" 
            className="text-brand-accent font-bold hover:underline"
          >
            Зареєструватися
          </Link>
        </p>
      </div>
    </div>
  );
};
