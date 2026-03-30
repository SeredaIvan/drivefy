import { Optional } from 'sequelize';

export interface ClientAttributes {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  driver_license_number: string;
  registration_date: Date;
  userId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ClientCreationAttributes
  extends Optional<ClientAttributes, 'id' | 'registration_date' | 'createdAt' | 'updatedAt'> {}

export type ClientUpdateAttributes = Partial<ClientCreationAttributes>;
