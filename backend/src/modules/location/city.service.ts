import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { City } from '../../models/city.model';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCityDto {
  @ApiProperty({ example: 'Kyiv' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;
}

@Injectable()
export class CityService {
  constructor(
    @InjectModel(City)
    private cityModel: typeof City,
  ) {}

  async findAll(): Promise<City[]> {
    return this.cityModel.findAll({ include: { all: true } });
  }

  /** Total number of cities. Used by the homepage stats bar. */
  async count(): Promise<number> {
    return this.cityModel.count();
  }

  async findPopular(limit = 10): Promise<City[]> {
    return this.cityModel.findAll({
      order: [['viewsCount', 'DESC']],
      limit: limit,
    });
  }

  async findOne(id: number): Promise<City> {
    const city = await this.cityModel.findByPk(id, { include: { all: true } });
    if (!city) {
      throw new NotFoundException(`City with ID ${id} not found`);
    }
    return city;
  }

  async create(dto: CreateCityDto): Promise<City> {
    return this.cityModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreateCityDto>): Promise<City> {
    const city = await this.findOne(id);
    return city.update(dto);
  }

  async remove(id: number): Promise<void> {
    const city = await this.findOne(id);
    await city.destroy();
  }
}
