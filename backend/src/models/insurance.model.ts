import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Car } from './car.model';
import { InsuranceAttributes, InsuranceCreationAttributes } from '../database/types/insurance.types';

@Table({ tableName: 'insurances' })
export class Insurance extends Model<InsuranceAttributes, InsuranceCreationAttributes> implements InsuranceAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  company_name: string;

  @Column({
    type: DataType.STRING(100),
    unique: true,
    allowNull: false,
  })
  policy_number: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  expiry_date: Date;
}
