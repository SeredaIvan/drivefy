'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import { NavLink } from '@/components/ui/NavLink';
import { selectIsOwner, selectIsAdmin } from '@/store/auth.slice';

interface WorkspaceSidebarProps {
  /** Called when a navigation link is clicked — used to close the mobile drawer. */
  onNavigate?: () => void;
}

const linkClass = 'flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all';

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({ onNavigate }) => {
  const isOwner = useSelector(selectIsOwner);
  const isAdmin = useSelector(selectIsAdmin);
  const canManageTeam = isOwner || isAdmin;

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
        {canManageTeam && (
          <NavLink
            href="/workspace"
            className={linkClass}
            activeClassName="bg-white/10"
            onClick={onNavigate}
          >
            {item('Огляд')}
          </NavLink>
        )}

        {canManageTeam && (
          <NavLink
            href="/workspace/employees"
            className={linkClass}
            activeClassName="bg-white/10"
            exact={false}
            onClick={onNavigate}
          >
            {item('Співробітники')}
          </NavLink>
        )}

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

        <NavLink
          href="/workspace/analytics"
          className={linkClass}
          activeClassName="bg-white/10"
          exact={false}
          onClick={onNavigate}
        >
          {item('Аналітика')}
        </NavLink>

        {isOwner && (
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
          <NavLink
            href="/account/bookings"
            className={linkClass}
            activeClassName="bg-white/10"
            onClick={onNavigate}
          >
            {item('Мої бронювання')}
          </NavLink>

          <NavLink
            href="/account/finances"
            className={linkClass}
            activeClassName="bg-white/10"
            onClick={onNavigate}
          >
            {item('Фінанси')}
          </NavLink>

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
