import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CarBrand } from '../../models/car-brand.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsOptional } from 'class-validator';

export class CreateCarBrandDto {
  @ApiProperty({ example: 'Toyota' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 'https://logo.url', required: false })
  @IsString()
  @IsOptional()
  logoUrl?: string;
}

@Injectable()
export class CarBrandService {
  constructor(
    @InjectModel(CarBrand)
    private brandModel: typeof CarBrand,
  ) {}

  async findAll(): Promise<CarBrand[]> {
    return this.brandModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<CarBrand> {
    const brand = await this.brandModel.findByPk(id, { include: { all: true } });
    if (!brand) {
      throw new NotFoundException(`CarBrand with ID ${id} not found`);
    }
    return brand;
  }

  async create(dto: CreateCarBrandDto): Promise<CarBrand> {
    return this.brandModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateCarBrandDto>): Promise<CarBrand> {
    const brand = await this.findOne(id);
    return brand.update(dto);
  }

  async remove(id: number): Promise<void> {
    const brand = await this.findOne(id);
    await brand.destroy();
  }
}
