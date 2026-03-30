import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { WhereOptions } from 'sequelize';
import { Rent } from '../../models/rent.model';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { CarsService } from '../cars/cars.service';
import { CarStatus } from '../../enums/car-status.enum';
import { RentStatus } from '../../enums/rent-status.enum';
import { Car } from '../../models/car.model';

@Injectable()
export class RentsService {
  constructor(
    @InjectModel(Rent)
    private rentModel: typeof Rent,
    private carsService: CarsService,
  ) {}

  async findAll(query: FindRentsQueryDto): Promise<{ data: Rent[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 30, clientId, carId, status } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {};

    if (clientId) {
      where.clientId = clientId;
    }
    if (carId) {
      where.carId = carId;
    }
    if (status) {
      where.status = status;
    }

    const { rows, count } = await this.rentModel.findAndCountAll({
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

  async findOne(id: number): Promise<Rent> {
    const rent = await this.rentModel.findByPk(id, { include: { all: true } });
    if (!rent) {
      throw new NotFoundException(`Rent with ID ${id} not found`);
    }
    return rent;
  }

  async create(createRentDto: CreateRentDto): Promise<Rent> {
    const car = await this.carsService.findOne(createRentDto.carId);
    
    if (car.status !== CarStatus.AVAILABLE) {
      throw new BadRequestException('Car is not available for rent');
    }

    const rent = await this.rentModel.create(createRentDto as any);
    
    // Update car status to RENTED
    await this.carsService.updateStatus(car.id, CarStatus.RENTED);

    return rent;
  }

  async update(id: number, updateRentDto: UpdateRentDto): Promise<Rent> {
    const rent = await this.findOne(id);
    return rent.update(updateRentDto);
  }

  async remove(id: number): Promise<void> {
    const rent = await this.findOne(id);
    await rent.destroy();
  }

  async cancel(id: number): Promise<Rent> {
    const rent = await this.findOne(id);
    
    if (rent.status !== RentStatus.ACTIVE) {
      throw new BadRequestException(`Cannot cancel rent with status ${rent.status}`);
    }

    await rent.update({ status: RentStatus.CANCELED });
    
    // Return car to available status
    await this.carsService.updateStatus(rent.carId, CarStatus.AVAILABLE);

    return rent;
  }

  async complete(id: number): Promise<Rent> {
    const rent = await this.findOne(id);
    
    if (rent.status !== RentStatus.ACTIVE) {
      throw new BadRequestException(`Cannot complete rent with status ${rent.status}`);
    }

    await rent.update({ status: RentStatus.COMPLETED });
    
    // Return car to available status
    await this.carsService.updateStatus(rent.carId, CarStatus.AVAILABLE);

    return rent;
  }
}
