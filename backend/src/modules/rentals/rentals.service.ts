import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { WhereOptions } from 'sequelize';
import { Rental } from '../../models/rental.model';
import { User } from '../../models/user.model';
import { Car } from '../../models/car.model';
import { Fine } from '../../models/fine.model';
import { Payment } from '../../models/payment.model';
import { Review } from '../../models/review.model';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { CarsService } from '../fleet/cars.service';
import { CarStatus } from '@common/types';
import { RentStatus } from '../../enums/rent-status.enum';

@Injectable()
export class RentalsService {
  constructor(
    @InjectModel(Rental)
    private rentalModel: typeof Rental,
    private fleetService: CarsService,
  ) {}

  async findAll(
    query: FindRentsQueryDto,
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 30, clientId, carId, status, isPaid } = query;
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
    if (isPaid !== undefined) {
      where.isPaid = isPaid;
    }

    const { rows, count } = await this.rentalModel.findAndCountAll({
      where,
      limit,
      offset,
      include: [
        { model: User, as: 'client' },
        { model: Car, as: 'car' },
        { model: User, as: 'employee' },
        { model: Fine, as: 'fines' },
        { model: Payment, as: 'payments' },
        { model: Review, as: 'reviews' },
      ],
      distinct: true,
      order: [['id', 'DESC']],
    });

    return {
      items: rows.map(rental => rental.get({ plain: true })),
      total: count,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<Rental> {
    const rental = await this.rentalModel.findByPk(id, {
      include: [
        { model: User, as: 'client' },
        { model: Car, as: 'car' },
        { model: User, as: 'employee' },
        { model: Fine, as: 'fines' },
        { model: Payment, as: 'payments' },
        { model: Review, as: 'reviews' },
      ],
    });
    if (!rental) {
      throw new NotFoundException(`Rental with ID ${id} not found`);
    }
    return rental;
  }

  async create(createRentDto: CreateRentDto): Promise<Rental> {
    const car = await this.fleetService.findOne(createRentDto.carId);

    if (car.status !== CarStatus.AVAILABLE) {
      throw new BadRequestException('Car is not available for rent');
    }

    const rental = await this.rentalModel.create(createRentDto as any);

    // Update car status to RENTED
    await this.fleetService.updateStatus(car.id, CarStatus.RENTED);

    return rental;
  }

  async update(id: number, updateRentDto: UpdateRentDto): Promise<Rental> {
    const rental = await this.findOne(id);
    return rental.update(updateRentDto);
  }

  async remove(id: number): Promise<void> {
    const rental = await this.findOne(id);
    await rental.destroy();
  }

  async cancel(id: number): Promise<Rental> {
    const rental = await this.findOne(id);

    // Check if it's already cancelled or completed
    if (rental.status === RentStatus.CANCELED || rental.status === RentStatus.COMPLETED) {
      throw new BadRequestException(`Cannot cancel rent with status ${rental.status}`);
    }

    await rental.update({ status: RentStatus.CANCELED });

    // Return car to available status
    await this.fleetService.updateStatus(rental.carId, CarStatus.AVAILABLE);

    return rental;
  }

  async complete(id: number): Promise<Rental> {
    const rental = await this.findOne(id);

    if (rental.status !== RentStatus.ACTIVE) {
      throw new BadRequestException(`Cannot complete rent with status ${rental.status}`);
    }

    await rental.update({ status: RentStatus.COMPLETED });

    // Return car to available status
    await this.fleetService.updateStatus(rental.carId, CarStatus.AVAILABLE);

    return rental;
  }
}
