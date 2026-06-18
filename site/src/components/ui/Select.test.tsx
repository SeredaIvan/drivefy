import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

const options = [
  { label: 'Економ', value: 'economy' },
  { label: 'Бізнес', value: 'business' },
  { label: 'Преміум', value: 'premium' },
];

describe('Select', () => {
  it('shows the placeholder when no value is selected', () => {
    render(<Select options={options} placeholder="Оберіть" />);
    expect(screen.getByText('Оберіть')).toBeInTheDocument();
  });

  it('shows the label of the selected option', () => {
    render(<Select options={options} value="business" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Бізнес');
  });

  it('opens and closes the list on trigger click', () => {
    render(<Select options={options} />);
    const trigger = screen.getByRole('combobox');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('calls onChange and closes when an option is picked', () => {
    const onChange = vi.fn();
    render(<Select options={options} onChange={onChange} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Преміум' }));
    expect(onChange).toHaveBeenCalledWith('premium');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes when clicking outside', () => {
    render(<Select options={options} />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('toggles with Enter and closes with Escape', () => {
    render(<Select options={options} />);
    const trigger = screen.getByRole('combobox');
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('moves selection with arrow keys', () => {
    const onChange = vi.fn();
    render(<Select options={options} value="economy" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    expect(onChange).toHaveBeenCalledWith('business');
  });

  it('moves selection up with ArrowUp', () => {
    const onChange = vi.fn();
    render(<Select options={options} value="business" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowUp' });
    expect(onChange).toHaveBeenCalledWith('economy');
  });

  it('marks the selected option with aria-selected', () => {
    render(<Select options={options} value="business" />);
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Бізнес' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Економ' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('renders image and svg option icons', () => {
    const withIcons = [
      { label: 'З картинкою', value: 'img', icon: { type: 'img' as const, src: '/x.png', alt: 'x' } },
      { label: 'З іконкою', value: 'svg', icon: { type: 'svg' as const, content: <i data-testid="svg-icon" /> } },
    ];
    render(<Select options={withIcons} value="img" />);
    // selected img icon shows in the trigger
    expect(screen.getByAltText('x')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByTestId('svg-icon')).toBeInTheDocument();
  });

  it('does not open when disabled', () => {
    render(<Select options={options} disabled />);
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('tabindex', '-1');
  });
});
