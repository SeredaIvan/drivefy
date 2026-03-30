import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { UserAttributes, UserCreationAttributes } from '../database/types/user.types';
import { PickupPoint } from './pickup-point.model';
import { UserRole } from '../enums/user-role.enum';

@Table({ tableName: 'users', timestamps: false })
export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  surname: string;

  @Column({
    type: DataType.STRING(180),
    unique: true,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    allowNull: false,
    defaultValue: UserRole.CLIENT,
  })
  role: UserRole;

  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  salonId: number;

  @BelongsTo(() => PickupPoint)
  salon: PickupPoint;

  @Column({
    type: DataType.STRING(100),
    field: 'driver_licence_number',
    allowNull: true,
  })
  driverLicenceNumber: string;

  @Column({
    type: DataType.DATE,
    field: 'createDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createDate: Date;

  @Column({
    type: DataType.DATE,
    field: 'updatedDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  password: string;
}
