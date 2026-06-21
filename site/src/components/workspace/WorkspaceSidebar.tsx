'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { NavLink } from '@/components/ui/NavLink';
import { usePermissions, Permission } from '@/common/permissions';

interface WorkspaceSidebarProps {
  /** Called when a navigation link is clicked — used to close the mobile drawer. */
  onNavigate?: () => void;
}

const linkClass = 'flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all';

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({ onNavigate }) => {
  // Navigation visibility is resolved through the central permission catalogue.
  const { can } = usePermissions();

  const item = (label: string) => (isActive: boolean) => (
    <span
      className={`${isActive ? 'text-white font-medium' : 'text-gray-400'} hover:text-brand-accent transition-colors`}
    >
      {label}
    </span>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="p-8 border-b border-white/5 flex items-center gap-3">
        <Image
          src="/logo_accent.svg"
          alt="Drivefy"
          width={40}
          height={24}
          priority
          style={{ height: 'auto' }}
        />
        <span className="text-xl font-bold tracking-tight">Workspace</span>
      </div>

      <nav className="flex-1 p-6 flex flex-col gap-2 overflow-y-auto">
        {can(Permission.VIEW_DASHBOARD) && (
          <NavLink
            href="/workspace"
            className={linkClass}
            activeClassName="bg-white/10"
            onClick={onNavigate}
          >
            {item('Огляд')}
          </NavLink>
        )}

        {/* All staff may view the roster; managing it is gated inside the page. */}
        <NavLink
          href="/workspace/employees"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Співробітники')}
        </NavLink>

        <NavLink
          href="/workspace/pickup-points"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Локації')}
        </NavLink>

        <NavLink
          href="/workspace/cars"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Автомобілі')}
        </NavLink>

        <NavLink
          href="/workspace/rentals"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Оренди')}
        </NavLink>

        <NavLink
          href="/workspace/handover"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Видача / Повернення')}
        </NavLink>

        <NavLink
          href="/workspace/fines"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Штрафи')}
        </NavLink>

        {can(Permission.MANAGE_COMPANY) && (
          <NavLink
            href="/workspace/settings"
            className={linkClass}
            activeClassName="bg-white/10"
            exact={false}
            onClick={onNavigate}
          >
            {item('Налаштування')}
          </NavLink>
        )}

        <div className="mt-auto pt-6 border-t border-white/5 flex flex-col gap-2">
          <Link href="/" onClick={onNavigate} className={`${linkClass} text-sm text-gray-400`}>
            Повернутися на сайт
          </Link>
          <NavLink
            href="/profile"
            className={`${linkClass} text-sm`}
            activeClassName="bg-white/5"
            onClick={onNavigate}
          >
            {(isActive) => (
              <span className={`${isActive ? 'text-white' : 'text-gray-400'}`}>Мій профіль</span>
            )}
          </NavLink>
        </div>
      </nav>
    </div>
  );
};
