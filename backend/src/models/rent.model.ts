import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, HasOne } from 'sequelize-typescript';
import { Client } from './client.model';
import { Car } from './car.model';
import { Employee } from './employee.model';
import { RentStatus } from '../enums/rent-status.enum';
import { Fine } from './fine.model';
import { Payment } from './payment.model';
import { RentAttributes, RentCreationAttributes } from '../database/types/rent.types';

@Table({ tableName: 'rents' })
export class Rent extends Model<RentAttributes, RentCreationAttributes> implements RentAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Client)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  clientId: number;

  @BelongsTo(() => Client)
  client: Client;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  @ForeignKey(() => Employee)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  employeeId: number;

  @BelongsTo(() => Employee)
  employee: Employee;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  start_date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  end_date: Date;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  total_amount: string;

  @Column({
    type: DataType.ENUM(...Object.values(RentStatus)),
    allowNull: false,
  })
  status: RentStatus;

  @HasMany(() => Fine)
  fines: Fine[];

  @HasOne(() => Payment)
  payment: Payment;
}
