import { Optional } from 'sequelize';

export interface EmployeeAttributes {
  id: number;
  firstName: string;
  lastName: string;
  position: string;
  pickupPointId?: number;
  hireDate: Date;
  userId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EmployeeCreationAttributes
  extends Optional<EmployeeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type EmployeeUpdateAttributes = Partial<EmployeeCreationAttributes>;
