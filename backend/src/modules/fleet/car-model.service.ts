import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CarModel } from '../../models/car-model.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsInt } from 'class-validator';
import { Op, WhereOptions } from 'sequelize';

export class CreateCarModelDto {
  @ApiProperty({ example: 'Camry' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  brandId: number;
}

@Injectable()
export class CarModelService {
  constructor(
    @InjectModel(CarModel)
    private modelModel: typeof CarModel,
  ) {}

  async findAll(brandId?: any): Promise<CarModel[]> {
    const where: WhereOptions = {};

    if (brandId) {
      if (typeof brandId === 'string' && brandId.includes(',')) {
        const ids = brandId
          .split(',')
          .map((id) => parseInt(id.trim()))
          .filter((id) => !isNaN(id));
        if (ids.length > 0) where.brandId = { [Op.in]: ids };
      } else if (Array.isArray(brandId)) {
        where.brandId = { [Op.in]: brandId };
      } else {
        const id = parseInt(brandId, 10);
        if (!isNaN(id)) where.brandId = id;
      }
    }

    return this.modelModel.findAll({
      where,
      include: { all: true },
      order: [['name', 'ASC']],
    });
  }

  async findOne(id: number): Promise<CarModel> {
    const model = await this.modelModel.findByPk(id, { include: { all: true } });
    if (!model) {
      throw new NotFoundException(`CarModel with ID ${id} not found`);
    }
    return model;
  }

  async create(dto: CreateCarModelDto): Promise<CarModel> {
    return this.modelModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateCarModelDto>): Promise<CarModel> {
    const model = await this.findOne(id);
    return model.update(dto);
  }

  async remove(id: number): Promise<void> {
    const model = await this.findOne(id);
    await model.destroy();
  }
}
