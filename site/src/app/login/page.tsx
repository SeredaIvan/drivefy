'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '@/services/features/auth.api';
import { setCredentials } from '@/store/auth.slice';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

import { IApiError } from '@/common/types/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const router = useRouter();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const result = await login({ email, password }).unwrap();
      const authData = result.data;
      dispatch(setCredentials(authData));
      
      const user = authData.user;
      if (['owner', 'admin', 'employee'].includes(user.role)) {
        router.push('/workspace');
      } else {
        router.push('/');
      }
    } catch (err: unknown) {
      const apiError = err as IApiError;
      setError(apiError?.data?.message || 'Невірний email або пароль');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-brand-light-gray p-4">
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

          {error && (
            <div className="bg-brand-warn/5 border border-brand-warn/20 text-brand-warn text-[14px] px-4 py-3 rounded-[8px] font-medium">
              {error}
            </div>
          )}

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
    </div>
  );
}
