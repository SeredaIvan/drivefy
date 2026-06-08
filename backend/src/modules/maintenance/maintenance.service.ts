import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MaintenanceRecord } from '../../models/maintenance-record.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumberString, IsDateString, IsUUID } from 'class-validator';

export class CreateMaintenanceRecordDto {
  @ApiProperty({ example: '660e8400-e29b-41d4-a716-446655440001' })
  @IsUUID()
  @IsNotEmpty()
  carId: string;

  @ApiProperty({ example: '2023-04-07' })
  @IsDateString()
  @IsNotEmpty()
  dateStart: string;

  @ApiProperty({ example: '2023-04-08' })
  @IsDateString()
  @IsNotEmpty()
  dateEnd: string;

  @ApiProperty({ example: 'Oil change' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '2500.00' })
  @IsNumberString()
  @IsNotEmpty()
  cost: string;
}

@Injectable()
export class MaintenanceService {
  constructor(
    @InjectModel(MaintenanceRecord)
    private maintenanceModel: typeof MaintenanceRecord,
  ) {}

  async findAll(): Promise<MaintenanceRecord[]> {
    return this.maintenanceModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<MaintenanceRecord> {
    const record = await this.maintenanceModel.findByPk(id, { include: { all: true } });
    if (!record) {
      throw new NotFoundException(`MaintenanceRecord with ID ${id} not found`);
    }
    return record;
  }

  async create(dto: CreateMaintenanceRecordDto): Promise<MaintenanceRecord> {
    return this.maintenanceModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateMaintenanceRecordDto>): Promise<MaintenanceRecord> {
    const record = await this.findOne(id);
    return record.update(dto as any);
  }

  async remove(id: number): Promise<void> {
    const record = await this.findOne(id);
    await record.destroy();
  }
}
