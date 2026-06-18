import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const handleLogin = vi.fn();
const loginState = { isLoading: false };

vi.mock('../hooks/useLoginLogic', () => ({
  useLoginLogic: () => ({ handleLogin, isLoading: loginState.isLoading }),
}));

import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  beforeEach(() => {
    handleLogin.mockClear();
    loginState.isLoading = false;
  });

  it('submits the typed email and password', () => {
    render(<LoginForm />);
    fireEvent.change(screen.getByPlaceholderText('example@mail.com'), {
      target: { value: 'a@b.test' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));
    expect(handleLogin).toHaveBeenCalledWith({ email: 'a@b.test', password: 'secret123' });
  });

  it('shows the loading state on the submit button', () => {
    loginState.isLoading = true;
    render(<LoginForm />);
    expect(screen.getByText('Завантаження...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders forgot-password and register links', () => {
    render(<LoginForm />);
    expect(screen.getByRole('link', { name: 'Забули пароль?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
    expect(screen.getByRole('link', { name: 'Зареєструватися' })).toHaveAttribute(
      'href',
      '/register',
    );
  });
});
