import { Optional } from 'sequelize';

export interface TransmissionTypeAttributes {
  id: number;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransmissionTypeCreationAttributes extends Optional<
  TransmissionTypeAttributes,
  'id' | 'createdAt' | 'updatedAt'
> {}
