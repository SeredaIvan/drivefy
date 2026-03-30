import { Optional } from 'sequelize';

export interface InsuranceAttributes {
  id: number;
  carId: string;
  company_name: string;
  policy_number: string;
  expiry_date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InsuranceCreationAttributes
  extends Optional<InsuranceAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type InsuranceUpdateAttributes = Partial<InsuranceCreationAttributes>;
