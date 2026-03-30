import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { Car } from '../../models/car.model';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FindCarsQueryDto } from './dto/find-cars-query.dto';
import { CarStatus } from '../../enums/car-status.enum';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car)
    private carModel: typeof Car,
  ) {}

  async findAll(query: FindCarsQueryDto): Promise<{ data: Car[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 30, brand, model, licensePlate, status, typeId, pickupPointId } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {};

    if (brand) {
      where.brand = { [Op.like]: `%${brand}%` };
    }
    if (model) {
      where.model = { [Op.like]: `%${model}%` };
    }
    if (licensePlate) {
      where.licensePlate = { [Op.like]: `%${licensePlate}%` };
    }
    if (status) {
      where.status = status;
    }
    if (typeId) {
      where.typeId = typeId;
    }
    if (pickupPointId) {
      where.pickupPointId = pickupPointId;
    }

    const { rows, count } = await this.carModel.findAndCountAll({
      where,
      limit,
      offset,
      include: { all: true },
      distinct: true,
      order: [['id', 'DESC']],
    });

    return {
      data: rows,
      total: count,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Car> {
    const car = await this.carModel.findByPk(id, { include: { all: true } });
    if (!car) {
      throw new NotFoundException(`Car with ID ${id} not found`);
    }
    return car;
  }

  async create(createCarDto: CreateCarDto): Promise<Car> {
    return this.carModel.create(createCarDto as any);
  }

  async update(id: string, updateCarDto: UpdateCarDto): Promise<Car> {
    const car = await this.findOne(id);
    return car.update(updateCarDto);
  }

  async remove(id: string): Promise<void> {
    const car = await this.findOne(id);
    await car.destroy();
  }

  async updateStatus(id: string, status: CarStatus): Promise<Car> {
    const car = await this.findOne(id);
    return car.update({ status });
  }
}
