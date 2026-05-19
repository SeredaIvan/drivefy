import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { CarType } from './car-type.model';
import { PickupPoint } from './pickup-point.model';
import { CarStatus } from '../enums/car-status.enum';
import { Rental } from './rental.model';
import { Insurance } from './insurance.model';
import { MaintenanceRecord } from './maintenance-record.model';
import { Review } from './review.model';
import { CarBrand } from './car-brand.model';
import { CarModel } from './car-model.model';
import { Company } from './company.model';
import { CarAttributes, CarCreationAttributes } from '../database/types/car.types';

@Table({ tableName: 'cars' })
export class Car extends Model<CarAttributes, CarCreationAttributes> implements CarAttributes {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => CarBrand)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  brandId: number;

  @BelongsTo(() => CarBrand)
  carBrand: CarBrand;

  @ForeignKey(() => CarModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  modelId: number;

  @BelongsTo(() => CarModel)
  carModel: CarModel;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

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

  @ForeignKey(() => Insurance)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  insuranceId: number;

  @BelongsTo(() => Insurance)
  insurance: Insurance;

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

  @Column({
    type: DataType.DECIMAL(3, 1),
    allowNull: false,
  })
  engineCapacity: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  viewsCount: number;

  @HasMany(() => Rental)
  rentals: Rental[];

  @HasMany(() => MaintenanceRecord)
  maintenanceRecords: MaintenanceRecord[];

  @HasMany(() => Review)
  reviews: Review[];
}
