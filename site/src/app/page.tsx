'use client';

import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated } from '@/store/auth.slice';

export default function Home() {
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <div className="flex flex-col items-center min-h-screen p-8 bg-brand-light-gray">
      <main className="flex flex-col gap-12 items-center w-full max-w-[1440px]">
        {/* User Info Section */}
        <section className="w-full bg-white p-8 rounded-[24px] shadow-sm border border-gray-100">
          {isAuthenticated && user ? (
            <div className="flex flex-col gap-2">
              <h2 className="text-[28px] font-bold text-brand-navy">
                Вітаємо, {user.name || 'Користувач'}! 👋
              </h2>
              <div className="flex flex-wrap gap-4 mt-2">
                <div className="bg-brand-light-gray px-4 py-2 rounded-lg">
                  <span className="text-gray-500 text-sm block">Email</span>
                  <span className="font-semibold text-brand-navy">{user.email}</span>
                </div>
                <div className="bg-brand-light-gray px-4 py-2 rounded-lg">
                  <span className="text-gray-500 text-sm block">Роль</span>
                  <span className="font-semibold text-brand-accent capitalize">{user.role}</span>
                </div>
                <div className="bg-brand-light-gray px-4 py-2 rounded-lg">
                  <span className="text-gray-500 text-sm block">ID користувача</span>
                  <span className="font-semibold text-brand-navy">#{user.id}</span>
                </div>
                {user.phone && (
                  <div className="bg-brand-light-gray px-4 py-2 rounded-lg">
                    <span className="text-gray-500 text-sm block">Телефон</span>
                    <span className="font-semibold text-brand-navy">{user.phone}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <h2 className="text-[28px] font-bold text-brand-navy mb-2">
                Ласкаво просимо до Drivefy!
              </h2>
              <p className="text-gray-500">
                Увійдіть в акаунт, щоб отримати повний доступ до всіх функцій сервісу.
              </p>
            </div>
          )}
        </section>

        <section className="w-full flex flex-col gap-8 items-center">
          <h1 className="text-4xl font-bold text-brand-navy">
            Доступні автомобілі
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Real cars will be loaded here */}
            <p className="col-span-full text-gray-500 italic">Тут незабаром з&apos;являться реальні автомобілі...</p>
          </div>
        </section>
      </main>
    </div>
  );
}
