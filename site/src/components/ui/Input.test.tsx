import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  it('renders a label when provided', () => {
    render(<Input label="Email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders no label by default', () => {
    const { container } = render(<Input placeholder="x" />);
    expect(container.querySelector('label')).toBeNull();
  });

  it('shows the error message and error styling', () => {
    render(<Input error="Обовʼязкове поле" />);
    expect(screen.getByText('Обовʼязкове поле')).toBeInTheDocument();
    expect(screen.getByRole('textbox').className).toMatch(/border-brand-warn/);
  });

  it('forwards value, placeholder and onChange', async () => {
    const onChange = vi.fn();
    render(<Input placeholder="Введіть" value="" onChange={onChange} />);
    const input = screen.getByPlaceholderText('Введіть');
    await userEvent.type(input, 'a');
    expect(onChange).toHaveBeenCalled();
  });
});
