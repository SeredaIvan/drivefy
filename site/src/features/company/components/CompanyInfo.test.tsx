import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CompanyInfo } from './CompanyInfo';
import { makeCompany } from '@/test/fixtures';

describe('CompanyInfo', () => {
  it('renders the address when present', () => {
    render(<CompanyInfo company={makeCompany({ address: 'вул. Тестова 1' })} />);
    expect(screen.getByText('вул. Тестова 1')).toBeInTheDocument();
  });

  it('renders phone and email contact buttons', () => {
    render(
      <CompanyInfo company={makeCompany({ phone: '+380501112233', email: 'a@b.test' })} />,
    );
    expect(screen.getByText('+380501112233')).toBeInTheDocument();
    expect(screen.getByText('a@b.test')).toBeInTheDocument();
    expect(screen.getByText('Зателефонувати')).toBeInTheDocument();
    expect(screen.getByText('Написати email')).toBeInTheDocument();
  });

  it('omits blocks for missing fields', () => {
    render(
      <CompanyInfo
        company={makeCompany({ address: undefined, phone: undefined, email: undefined })}
      />,
    );
    expect(screen.queryByText('Адреса головного офісу')).not.toBeInTheDocument();
    expect(screen.queryByText('Зателефонувати')).not.toBeInTheDocument();
    expect(screen.queryByText('Написати email')).not.toBeInTheDocument();
  });
});
