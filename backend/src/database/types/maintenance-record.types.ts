import { Optional } from 'sequelize';

export interface MaintenanceRecordAttributes {
  id: number;
  carId: string;
  dateStart: Date;
  dateEnd: Date;
  description: string;
  cost: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface MaintenanceRecordCreationAttributes extends Optional<
  MaintenanceRecordAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}

export type MaintenanceRecordUpdateAttributes = Partial<MaintenanceRecordCreationAttributes>;
