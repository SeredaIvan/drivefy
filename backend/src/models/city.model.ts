import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { ApiProperty } from '@nestjs/swagger';
import { CityAttributes, CityCreationAttributes } from '../database/types/city.types';
import { PickupPoint } from './pickup-point.model';

@Table({ tableName: 'cities' })
export class City extends Model<CityAttributes, CityCreationAttributes> implements CityAttributes {
  @ApiProperty({ example: 1 })
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ApiProperty({ example: 'Kyiv' })
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  name: string;

  @ApiProperty({ example: 150 })
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  viewsCount: number;

  @HasMany(() => PickupPoint)
  pickupPoints: PickupPoint[];
}
