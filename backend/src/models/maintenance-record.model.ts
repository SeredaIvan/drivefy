import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Car } from './car.model';
import {
  MaintenanceRecordAttributes,
  MaintenanceRecordCreationAttributes,
} from '../database/types/maintenance-record.types';

@Table({ tableName: 'maintenance_records' })
export class MaintenanceRecord
  extends Model<MaintenanceRecordAttributes, MaintenanceRecordCreationAttributes>
  implements MaintenanceRecordAttributes
{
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
    type: DataType.DATE,
    allowNull: false,
  })
  dateStart: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  dateEnd: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  description: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  cost: string;
}
