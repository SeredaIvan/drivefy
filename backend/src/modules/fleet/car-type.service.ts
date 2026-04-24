import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CarType } from '../../models/car-type.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCarTypeDto {
  @ApiProperty({ example: 'Sedan' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;
}

@Injectable()
export class CarTypeService {
  constructor(
    @InjectModel(CarType)
    private typeModel: typeof CarType,
  ) {}

  async findAll(): Promise<CarType[]> {
    return this.typeModel.findAll();
  }

  async findOne(id: number): Promise<CarType> {
    const type = await this.typeModel.findByPk(id);
    if (!type) {
      throw new NotFoundException(`CarType with ID ${id} not found`);
    }
    return type;
  }

  async create(dto: CreateCarTypeDto): Promise<CarType> {
    return this.typeModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateCarTypeDto>): Promise<CarType> {
    const type = await this.findOne(id);
    return type.update(dto);
  }

  async remove(id: number): Promise<void> {
    const type = await this.findOne(id);
    await type.destroy();
  }
}
