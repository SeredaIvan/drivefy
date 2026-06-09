import { CarStatus, RentalStatus } from '@common/enums';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { WhereOptions } from 'sequelize';
import { Rental } from '../../models/rental.model';
import { User } from '../../models/user.model';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';
import { Fine } from '../../models/fine.model';
import { Payment } from '../../models/payment.model';
import { Review } from '../../models/review.model';
import { CreateRentDto } from './dto/create-rent.dto';
import { UpdateRentDto } from './dto/update-rent.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { CarsService } from '../fleet/cars.service';
import * as QRCode from 'qrcode';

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
      items: rows.map((rental) => rental.get({ plain: true })),
      total: count,
      page,
      limit,
    };
  }

  /** Rentals belonging to the given client, reusing the paginated findAll filters. */
  async findMy(
    clientId: number,
    query: FindRentsQueryDto,
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    return this.findAll({ ...query, clientId });
  }

  async findOne(id: number): Promise<Rental> {
    const rental = await this.rentalModel.findByPk(id, {
      include: [
        { model: User, as: 'client' },
        {
          model: Car,
          as: 'car',
          include: [
            { model: CarBrand, as: 'carBrand' },
            { model: CarModel, as: 'carModel' },
            { model: PickupPoint, as: 'pickupPoint', include: [{ model: City, as: 'city' }] },
          ],
        },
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
    // Validate by dates (booked / maintenance / insurance), not by current status.
    await this.fleetService.assertDatesBookable(
      createRentDto.carId,
      createRentDto.start_date as string,
      createRentDto.end_date as string,
    );

    const rental = await this.rentalModel.create(createRentDto as any);

    // Reflect the current state on the car (informational only).
    await this.fleetService.updateStatus(createRentDto.carId, CarStatus.RENTED);

    return rental;
  }

  /**
   * Creates a rental as a result of a successful payment (called from the Stripe
   * webhook). The rental is marked paid and ACTIVE, and the car is set to RENTED.
   */
  async createRentalFromPayment(data: {
    carId: string;
    clientId: number;
    start_date: string;
    end_date: string;
    total_amount: string;
  }): Promise<Rental> {
    const rental = await this.rentalModel.create({
      carId: data.carId,
      clientId: data.clientId,
      start_date: data.start_date,
      end_date: data.end_date,
      total_amount: data.total_amount,
      status: RentalStatus.ACTIVE,
      isPaid: true,
    });

    // Generate a pickup QR code encoding the booking reference. Rentals use an
    // integer id, so the payload is `drivefy:rental:<id>` (not a uuid).
    try {
      const qrCode = await QRCode.toDataURL(`drivefy:rental:${rental.id}`);
      await rental.update({ qrCode });
    } catch {
      // QR is non-critical; the rental is still valid without it.
    }

    // Best-effort: mark the car as rented. If it is already unavailable we still
    // keep the rental (the payment has already gone through).
    try {
      await this.fleetService.updateStatus(data.carId, CarStatus.RENTED);
    } catch {
      // ignore — car status is secondary to the confirmed booking
    }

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
    if (rental.status === RentalStatus.CANCELLED || rental.status === RentalStatus.COMPLETED) {
      throw new BadRequestException(`Cannot cancel rent with status ${rental.status}`);
    }

    await rental.update({ status: RentalStatus.CANCELLED });

    // Return car to available status
    await this.fleetService.updateStatus(rental.carId, CarStatus.AVAILABLE);

    return rental;
  }

  async complete(id: number): Promise<Rental> {
    const rental = await this.findOne(id);

    if (rental.status !== RentalStatus.ACTIVE) {
      throw new BadRequestException(`Cannot complete rent with status ${rental.status}`);
    }

    await rental.update({ status: RentalStatus.COMPLETED });

    // Return car to available status
    await this.fleetService.updateStatus(rental.carId, CarStatus.AVAILABLE);

    return rental;
  }
}
