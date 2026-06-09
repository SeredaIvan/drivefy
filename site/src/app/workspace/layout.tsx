'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RoleGuard } from '@/components/RoleGuard';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, App } from 'antd';

import { NavLink } from '@/components/ui/NavLink';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectIsAdmin } from '@/store/auth.slice';
import { ROLES } from "@common";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isOwner = useSelector(selectIsOwner);
  const isAdmin = useSelector(selectIsAdmin);
  
  const canManageTeam = isOwner || isAdmin;

  /**
   * Note: Middleware handles primary route protection.
   * RoleGuard here provides client-side synchronization and 
   * fine-grained access control within the workspace.
   */
  return (
    <RoleGuard allowedRoles={[...ROLES.STAFF]} redirectTo="/">
      <AntdRegistry>
        <ConfigProvider theme={{
          token: {
            colorPrimary: '#F97316', // brand-accent
            colorSuccess: '#10B981',
            colorWarning: '#F59E0B', // brand-accent-two
            colorError: '#EF4444',   // brand-warn
            borderRadius: 12,
            fontFamily: 'inherit',
          },
          components: {
            Button: {
              borderRadius: 8,
              fontWeight: 600,
            },
            Card: {
              borderRadius: 12,
            },
            Table: {
              borderRadius: 12,
            },
            Modal: {
              borderRadiusLG: 20,
            }
          }
        }}>
          <App>
            <div className="h-screen bg-brand-light-gray flex overflow-hidden">
              {/* Sidebar */}
              <aside className="w-72 bg-brand-navy text-white flex flex-col shadow-xl z-20">
                <div className="p-8 border-b border-white/5 flex items-center gap-3">
                  <Image src="/logo_accent.svg" alt="Drivefy" width={40} height={24} priority style={{ height: 'auto' }} />
                  <span className="text-xl font-bold tracking-tight">Workspace</span>
                </div>
                
                <nav className="flex-1 p-6 flex flex-col gap-2">
                  <NavLink 
                    href="/workspace" 
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                    activeClassName="bg-white/10"
                  >
                    {(isActive) => (
                      <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Огляд</span>
                    )}
                  </NavLink>
                  {canManageTeam && (
                    <NavLink 
                      href="/workspace/employees" 
                      className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                      activeClassName="bg-white/10"
                      exact={false}
                    >
                      {(isActive) => (
                        <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Співробітники</span>
                      )}
                    </NavLink>
                  )}
                  <NavLink 
                    href="/workspace/pickup-points" 
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                    activeClassName="bg-white/10"
                    exact={false}
                  >
                    {(isActive) => (
                      <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Локації</span>
                    )}
                  </NavLink>
                  <NavLink 
                    href="/workspace/cars" 
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                    activeClassName="bg-white/10"
                    exact={false}
                  >
                    {(isActive) => (
                      <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Автомобілі</span>
                    )}
                  </NavLink>
                  <NavLink 
                    href="/workspace/rentals" 
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                    activeClassName="bg-white/10"
                    exact={false}
                  >
                    {(isActive) => (
                      <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Оренди</span>
                    )}
                  </NavLink>
                  <NavLink
                    href="/workspace/analytics"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                    activeClassName="bg-white/10"
                    exact={false}
                  >
                    {(isActive) => (
                      <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Аналітика</span>
                    )}
                  </NavLink>

                  {isOwner && (
                    <NavLink
                      href="/workspace/settings"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all"
                      activeClassName="bg-white/10"
                      exact={false}
                    >
                      {(isActive) => (
                        <span className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}>Налаштування</span>
                      )}
                    </NavLink>
                  )}

                  <div className="mt-auto pt-6 border-t border-white/5">
                    <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-sm text-gray-400">
                       Повернутися на сайт
                    </Link>
                    <NavLink 
                      href="/profile" 
                      className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-sm"
                      activeClassName="bg-white/5"
                    >
                      {(isActive) => (
                        <span className={`${isActive ? 'text-white' : 'text-gray-400'}`}>Мій профіль</span>
                      )}
                    </NavLink>
                  </div>
                </nav>
              </aside>
              
              {/* Main Content */}
              <main className="flex-1 overflow-y-auto bg-[#F8F9FB] relative">
                <div className="p-8 max-w-[1600px] mx-auto">
                  {children}
                </div>
              </main>
            </div>
          </App>
        </ConfigProvider>
      </AntdRegistry>
    </RoleGuard>
  );
}
