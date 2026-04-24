import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Fine } from '../../models/fine.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, IsNumberString } from 'class-validator';

export class CreateFineDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  rentalId: number;

  @ApiProperty({ example: 'Speeding' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '500.00' })
  @IsNumberString()
  @IsNotEmpty()
  amount: string;
}

@Injectable()
export class FineService {
  constructor(
    @InjectModel(Fine)
    private fineModel: typeof Fine,
  ) {}

  async findAll(): Promise<Fine[]> {
    return this.fineModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<Fine> {
    const fine = await this.fineModel.findByPk(id, { include: { all: true } });
    if (!fine) {
      throw new NotFoundException(`Fine with ID ${id} not found`);
    }
    return fine;
  }

  async create(dto: CreateFineDto): Promise<Fine> {
    return this.fineModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateFineDto>): Promise<Fine> {
    const fine = await this.findOne(id);
    return fine.update(dto as any);
  }

  async remove(id: number): Promise<void> {
    const fine = await this.findOne(id);
    await fine.destroy();
  }
}
