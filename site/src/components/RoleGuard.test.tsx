import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithStore } from '@/test/test-utils';
import { makeUser } from '@/test/fixtures';
import { routerPushMock } from '../../vitest.setup';
import { RoleGuard } from './RoleGuard';
import { UserRole } from '@common';

const authState = (role: string | null) => ({
  auth: {
    isAuthenticated: role !== null,
    user: role ? makeUser(role) : null,
    token: role ? 't' : null,
    isInitialized: true,
  },
});

describe('RoleGuard', () => {
  it('always renders children for guest-allowed pages', () => {
    renderWithStore(
      <RoleGuard allowedRoles={UserRole.GUEST}>
        <div>Public</div>
      </RoleGuard>,
      { preloadedState: authState(null) },
    );
    expect(screen.getByText('Public')).toBeInTheDocument();
    expect(routerPushMock).not.toHaveBeenCalled();
  });

  it('renders children when the user role is allowed', () => {
    renderWithStore(
      <RoleGuard allowedRoles={[UserRole.CLIENT, UserRole.ADMIN]}>
        <div>Secret</div>
      </RoleGuard>,
      { preloadedState: authState(UserRole.CLIENT) },
    );
    expect(screen.getByText('Secret')).toBeInTheDocument();
  });

  it('accepts a single role (not an array)', () => {
    renderWithStore(
      <RoleGuard allowedRoles={UserRole.OWNER}>
        <div>OwnerArea</div>
      </RoleGuard>,
      { preloadedState: authState(UserRole.OWNER) },
    );
    expect(screen.getByText('OwnerArea')).toBeInTheDocument();
  });

  it('redirects to login when unauthenticated and guests are not allowed', () => {
    renderWithStore(
      <RoleGuard allowedRoles={UserRole.CLIENT}>
        <div>Secret</div>
      </RoleGuard>,
      { preloadedState: authState(null) },
    );
    expect(routerPushMock).toHaveBeenCalledWith('/login');
    expect(screen.queryByText('Secret')).not.toBeInTheDocument();
  });

  it('redirects to redirectTo when the role is not allowed', () => {
    renderWithStore(
      <RoleGuard allowedRoles={UserRole.ADMIN} redirectTo="/no-access">
        <div>AdminOnly</div>
      </RoleGuard>,
      { preloadedState: authState(UserRole.CLIENT) },
    );
    expect(routerPushMock).toHaveBeenCalledWith('/no-access');
    expect(screen.getByText('Перевірка доступу...')).toBeInTheDocument();
    expect(screen.queryByText('AdminOnly')).not.toBeInTheDocument();
  });
});
