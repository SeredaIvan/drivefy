import { Optional } from 'sequelize';

export interface CompanyAttributes {
  id: number;
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  carsCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CompanyCreationAttributes extends Optional<
  CompanyAttributes,
  'id' | 'logoUrl' | 'address' | 'phone' | 'email' | 'createdAt' | 'updatedAt'
> {}

export type CompanyUpdateAttributes = Partial<CompanyCreationAttributes>;
