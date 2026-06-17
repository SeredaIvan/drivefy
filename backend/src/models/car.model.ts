import { CarStatus } from '@common/enums';
import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  BelongsToMany,
} from 'sequelize-typescript';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CarBrand } from './car-brand.model';
import { CarModel } from './car-model.model';
import { Company } from './company.model';
import { CarType } from './car-type.model';
import { PickupPoint } from './pickup-point.model';

import { Rental } from './rental.model';
import { Insurance } from './insurance.model';
import { MaintenanceRecord } from './maintenance-record.model';
import { Review } from './review.model';
import { FuelType as FuelTypeModel } from './fuel-type.model';
import { TransmissionType as TransmissionTypeModel } from './transmission-type.model';
import { User } from './user.model';
import { Favorite } from './favorite.model';
import { CarAttributes, CarCreationAttributes } from '../database/types/car.types';

@Table({ tableName: 'cars' })
export class Car extends Model<CarAttributes, CarCreationAttributes> implements CarAttributes {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => CarBrand)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  brandId: number;

  @BelongsTo(() => CarBrand)
  carBrand: CarBrand;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => CarModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  modelId: number;

  @BelongsTo(() => CarModel)
  carModel: CarModel;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @ApiProperty({ example: 2024 })
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  year: number;

  @ApiProperty({ example: 'AA 1234 BB' })
  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  licensePlate: string;

  @ApiPropertyOptional({ example: '/uploads/cars/2026/06/file.webp' })
  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  imageUrl: string;

  @ApiPropertyOptional({ example: ['/uploads/cars/img1.webp', '/uploads/cars/img2.webp'] })
  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
    defaultValue: [],
  })
  images: string[];

  @ApiProperty({ example: 1 })
  @ForeignKey(() => CarType)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  typeId: number;

  @BelongsTo(() => CarType)
  type: CarType;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  pickupPointId: number;

  @BelongsTo(() => PickupPoint)
  pickupPoint: PickupPoint;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => Insurance)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  insuranceId: number;

  @BelongsTo(() => Insurance)
  insurance: Insurance;

  @ApiProperty({ example: '150.00' })
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  dailyPrice: string;

  @ApiProperty({ enum: CarStatus, example: CarStatus.AVAILABLE })
  @Column({
    type: DataType.ENUM(...Object.values(CarStatus)),
    allowNull: false,
  })
  status: CarStatus;

  @ApiProperty({ example: 2.5 })
  @Column({
    type: DataType.DECIMAL(3, 1),
    allowNull: false,
  })
  engineCapacity: number;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => FuelTypeModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  fuelTypeId: number;

  @BelongsTo(() => FuelTypeModel)
  fuelType: FuelTypeModel;

  @ApiProperty({ example: 1 })
  @ForeignKey(() => TransmissionTypeModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  transmissionTypeId: number;

  @BelongsTo(() => TransmissionTypeModel)
  transmissionType: TransmissionTypeModel;

  @ApiProperty({ example: 100 })
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  viewsCount: number;

  @ApiProperty({ example: 0, description: 'Number of times the car has been rented' })
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  ordersCount: number;

  @ApiProperty({ example: 5, description: 'Number of seats in the car' })
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 5,
  })
  seatsCount: number;

  @ApiProperty({ example: 'Black', required: false, description: 'Color of the car' })
  @Column({
    type: DataType.STRING(50),
    allowNull: true,
  })
  color: string;

  @ApiProperty({ example: 50000, required: false })
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: 0,
  })
  mileage: number;

  @ApiProperty({ example: 60000, required: false })
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'next_maintenance_mileage',
  })
  nextMaintenanceMileage: number;

  @ApiProperty({ example: '2024-12-31', required: false })
  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'next_maintenance_date',
  })
  nextMaintenanceDate: Date;

  @ApiProperty({ example: 'AXA', required: false })
  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'insurance_company_name',
  })
  insuranceCompanyName: string;

  @ApiProperty({ example: 'POL-123', required: false })
  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'insurance_policy_number',
  })
  insurancePolicyNumber: string;

  @ApiProperty({ example: '2025-12-31', required: false })
  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'insurance_expiry_date',
  })
  insuranceExpiryDate: Date;

  @ApiProperty({
    example: false,
    description: 'Bookings for this car require company confirmation before payment',
  })
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'manual_confirmation',
  })
  manualConfirmation: boolean;

  @ApiPropertyOptional({ example: 4.7, description: 'Average rating from reviews (1–5)' })
  @Column({
    type: DataType.DECIMAL(3, 2),
    allowNull: true,
    defaultValue: null,
  })
  averageRating: number | null;

  @HasMany(() => Rental)
  rentals: Rental[];

  @HasMany(() => MaintenanceRecord)
  maintenanceRecords: MaintenanceRecord[];

  @HasMany(() => Review)
  reviews: Review[];

  @BelongsToMany(() => User, () => Favorite)
  favoritedByUsers: User[];
}
