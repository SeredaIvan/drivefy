import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { PickupPoint } from '../../models/pickup-point.model';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsBoolean, IsOptional, IsInt } from 'class-validator';

export class CreatePickupPointDto {
  @ApiProperty({ example: 'Main Salon' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address: string;

  @ApiProperty({ example: '+380000000001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsOptional()
  isSalon?: boolean = false;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  companyId?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  cityId?: number;

  @ApiPropertyOptional({ example: '50.4501, 30.5234' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  mapLocation?: string;
}

@Injectable()
export class PickupPointService {
  constructor(
    @InjectModel(PickupPoint)
    private pickupPointModel: typeof PickupPoint,
  ) {}

  async findAll(): Promise<PickupPoint[]> {
    return this.pickupPointModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<PickupPoint> {
    const point = await this.pickupPointModel.findByPk(id, { include: { all: true } });
    if (!point) {
      throw new NotFoundException(`PickupPoint with ID ${id} not found`);
    }
    return point;
  }

  async create(dto: CreatePickupPointDto): Promise<PickupPoint> {
    return this.pickupPointModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreatePickupPointDto>): Promise<PickupPoint> {
    const point = await this.findOne(id);
    return point.update(dto);
  }

  async remove(id: number): Promise<void> {
    const point = await this.findOne(id);
    await point.destroy();
  }
}
