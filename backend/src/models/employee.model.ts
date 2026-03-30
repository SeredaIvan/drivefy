import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { PickupPoint } from './pickup-point.model';
import { User } from './user.model';
import { EmployeeAttributes, EmployeeCreationAttributes } from '../database/types/employee.types';

@Table({ tableName: 'employees' })
export class Employee extends Model<EmployeeAttributes, EmployeeCreationAttributes> implements EmployeeAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  firstName: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  lastName: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  position: string;

  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  pickupPointId: number;

  @BelongsTo(() => PickupPoint)
  pickupPoint: PickupPoint;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  hireDate: Date;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  userId: number;

  @BelongsTo(() => User)
  user: User;
}
