import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Insurance } from '../../models/insurance.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsDateString } from 'class-validator';

export class CreateInsuranceDto {
  @ApiProperty({ example: 'AXA Insurance' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  company_name: string;

  @ApiProperty({ example: 'POL-123456789' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  policy_number: string;

  @ApiProperty({ example: '2025-12-31' })
  @IsDateString()
  @IsNotEmpty()
  expiry_date: string;
}

@Injectable()
export class InsuranceService {
  constructor(
    @InjectModel(Insurance)
    private insuranceModel: typeof Insurance,
  ) {}

  async findAll(): Promise<Insurance[]> {
    return this.insuranceModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<Insurance> {
    const insurance = await this.insuranceModel.findByPk(id, { include: { all: true } });
    if (!insurance) {
      throw new NotFoundException(`Insurance with ID ${id} not found`);
    }
    return insurance;
  }

  async create(dto: CreateInsuranceDto): Promise<Insurance> {
    return this.insuranceModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateInsuranceDto>): Promise<Insurance> {
    const insurance = await this.findOne(id);
    return insurance.update(dto as any);
  }

  async remove(id: number): Promise<void> {
    const insurance = await this.findOne(id);
    await insurance.destroy();
  }
}
