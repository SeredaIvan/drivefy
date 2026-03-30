import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, HasOne } from 'sequelize-typescript';
import { CarType } from './car-type.model';
import { PickupPoint } from './pickup-point.model';
import { CarStatus } from '../enums/car-status.enum';
import { Rent } from './rent.model';
import { Insurance } from './insurance.model';
import { MaintenanceRecord } from './maintenance-record.model';
import { Review } from './review.model';
import { CarAttributes, CarCreationAttributes } from '../database/types/car.types';

@Table({ tableName: 'cars' })
export class Car extends Model<CarAttributes, CarCreationAttributes> implements CarAttributes {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  brand: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  model: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  year: number;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  licensePlate: string;

  @ForeignKey(() => CarType)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  typeId: number;

  @BelongsTo(() => CarType)
  type: CarType;

  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  pickupPointId: number;

  @BelongsTo(() => PickupPoint)
  pickupPoint: PickupPoint;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  dailyPrice: string;

  @Column({
    type: DataType.ENUM(...Object.values(CarStatus)),
    allowNull: false,
  })
  status: CarStatus;

  @HasMany(() => Rent)
  rents: Rent[];

  @HasOne(() => Insurance)
  insurance: Insurance;

  @HasMany(() => MaintenanceRecord)
  maintenanceRecords: MaintenanceRecord[];

  @HasMany(() => Review)
  reviews: Review[];
}
