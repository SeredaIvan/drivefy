import { CarStatus, RentalStatus, UserRole } from '@common/enums';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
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
import { ReserveRentalDto } from './dto/reserve-rental.dto';
import { FindRentsQueryDto } from './dto/find-rents-query.dto';
import { CarsService } from '../fleet/cars.service';
import { PriceCalculatorService } from '../fleet/price-calculator.service';
import { AuthUser } from '../../decorators/current-user.decorator';
import * as QRCode from 'qrcode';

@Injectable()
export class RentalsService {
  constructor(
    @InjectModel(Rental)
    private rentalModel: typeof Rental,
    private fleetService: CarsService,
    private priceCalculator: PriceCalculatorService,
  ) {}

  /** Inclusive day count, matching the booking/payment logic. */
  private diffDays(startDate: string, endDate: string): number {
    const toDay = (d: string) => {
      const date = new Date(d);
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    };
    const days = Math.floor((toDay(endDate) - toDay(startDate)) / 86_400_000) + 1;
    if (Number.isNaN(days) || days <= 0) {
      throw new BadRequestException('End date must be on or after start date');
    }
    return days;
  }

  /**
   * Generates and persists the pickup QR code for a rental. Non-critical: a
   * failure here does not invalidate the rental.
   */
  private async attachQrCode(rental: Rental): Promise<void> {
    try {
      const qrCode = await QRCode.toDataURL(`drivefy:rental:${rental.id}`);
      await rental.update({ qrCode });
    } catch {
      // ignore — QR is optional
    }
  }

  /** Throws unless the rental's car belongs to the acting staff member's company. */
  private assertCompanyOwnership(rental: Rental, user: AuthUser): void {
    if (!rental.car) {
      throw new BadRequestException('Rental car is not loaded');
    }
    if (!user.companyId || rental.car.companyId !== user.companyId) {
      throw new ForbiddenException('Ця оренда належить іншій компанії');
    }
  }

  async findAll(
    query: FindRentsQueryDto,
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 30, clientId, carId, status, isPaid, companyId, search } = query;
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

    // Free-text search across rental id, client (name/surname/phone) and car
    // (brand/model/plate). Association columns use Sequelize's `$path$` syntax.
    const term = search?.trim();
    if (term) {
      const like = { [Op.iLike]: `%${term}%` };
      const or: any[] = [
        { '$client.name$': like },
        { '$client.surname$': like },
        { '$client.phone$': like },
        { '$car.licensePlate$': like },
        { '$car.carBrand.name$': like },
        { '$car.carModel.name$': like },
      ];
      const asId = Number(term.replace(/^#/, ''));
      if (Number.isInteger(asId) && asId > 0) {
        or.push({ id: asId });
      }
      (where as any)[Op.or] = or;
    }

    // Whitelisted in the DTO; default to newest first.
    const sortBy = query.sortBy ?? 'id';
    const sortOrder = query.sortOrder ?? 'DESC';

    const { rows, count } = await this.rentalModel.findAndCountAll({
      where,
      limit,
      offset,
      include: [
        { model: User, as: 'client' },
        // When companyId is given, scope rentals to that company's cars.
        {
          model: Car,
          as: 'car',
          ...(companyId ? { where: { companyId }, required: true } : {}),
          include: [
            { model: CarBrand, as: 'carBrand' },
            { model: CarModel, as: 'carModel' },
          ],
        },
        { model: User, as: 'employee' },
        { model: Fine, as: 'fines' },
        { model: Payment, as: 'payments' },
        { model: Review, as: 'reviews' },
      ],
      distinct: true,
      // `subQuery: false` lets the `$association$` search clauses resolve against
      // the joined tables while still paginating correctly.
      subQuery: false,
      order: [[sortBy, sortOrder]],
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

  async findOneForUser(id: number, user: AuthUser): Promise<Rental> {
    const rental = await this.findOne(id);

    const isClient = rental.clientId === user.id;
    const isCompanyStaff = user.companyId != null && rental.car?.companyId === user.companyId;
    const isAdmin = user.role === UserRole.ADMIN;

    if (!isClient && !isCompanyStaff && !isAdmin) {
      throw new ForbiddenException('Доступ заборонено');
    }

    return rental;
  }

  async create(createRentDto: CreateRentDto): Promise<Rental> {
    // Validate by dates (booked / maintenance / insurance), not by current status.
    await this.fleetService.assertDatesBookable(
      createRentDto.carId,
      createRentDto.start_date,
      createRentDto.end_date,
    );

    return await this.rentalModel.create(createRentDto as any);
  }

  /**
   * Client reservation for a car that requires manual company confirmation.
   * Created unpaid + PENDING; the client pays only after the company confirms.
   */
  async reserve(clientId: number, dto: ReserveRentalDto): Promise<Rental> {
    const car = await this.fleetService.findOne(dto.carId);

    await this.fleetService.assertDatesBookable(dto.carId, dto.start_date, dto.end_date);

    const days = this.diffDays(dto.start_date, dto.end_date);
    const breakdown = await this.priceCalculator.calculateRentalPrice(dto.carId, days);

    return await this.rentalModel.create({
      carId: dto.carId,
      clientId,
      start_date: dto.start_date,
      end_date: dto.end_date,
      total_amount: breakdown.total.toFixed(2),
      status: RentalStatus.PENDING,
      isPaid: false,
      needsConfirmation: !!car.manualConfirmation,
      isConfirmed: false,
    });
  }

  /** Company approves a reservation that requires manual confirmation. */
  async confirmReservation(id: number, user: AuthUser): Promise<Rental> {
    const rental = await this.findOne(id);
    this.assertCompanyOwnership(rental, user);

    if (!rental.needsConfirmation || rental.isConfirmed) {
      throw new BadRequestException('Ця бронь не потребує підтвердження');
    }
    await rental.update({ isConfirmed: true });
    return rental;
  }

  /** Company rejects a reservation; frees the dates. */
  async rejectReservation(id: number, user: AuthUser): Promise<Rental> {
    const rental = await this.findOne(id);
    this.assertCompanyOwnership(rental, user);

    if (rental.status === RentalStatus.COMPLETED || rental.status === RentalStatus.CANCELLED) {
      throw new BadRequestException(`Cannot reject rental with status ${rental.status}`);
    }
    await rental.update({ status: RentalStatus.CANCELLED });
    return rental;
  }

  /** Hand the car over to the client: AWAITING_PICKUP -> ACTIVE, car -> RENTED. */
  async issueCar(id: number, user: AuthUser): Promise<Rental> {
    const rental = await this.findOne(id);
    this.assertCompanyOwnership(rental, user);

    if (rental.status !== RentalStatus.AWAITING_PICKUP) {
      throw new BadRequestException('Авто можна видати лише для оренди, що очікує видачі');
    }
    if (!rental.isPaid) {
      throw new BadRequestException('Оренда ще не оплачена');
    }
    if (rental.needsConfirmation && !rental.isConfirmed) {
      throw new BadRequestException('Бронь ще не підтверджена компанією');
    }

    await rental.update({
      status: RentalStatus.ACTIVE,
      issuedAt: new Date(),
      employeeId: user.id,
    });
    await this.fleetService.updateStatus(rental.carId, CarStatus.RENTED);

    return rental;
  }

  /** Accept the car back: ACTIVE -> COMPLETED, car -> AVAILABLE. */
  async returnCar(id: number, user: AuthUser): Promise<Rental> {
    const rental = await this.findOne(id);
    this.assertCompanyOwnership(rental, user);

    if (rental.status !== RentalStatus.ACTIVE) {
      throw new BadRequestException('Повернути можна лише активну оренду');
    }

    await rental.update({ status: RentalStatus.COMPLETED, returnedAt: new Date() });
    await this.fleetService.updateStatus(rental.carId, CarStatus.AVAILABLE);

    return rental;
  }

  /**
   * Creates a rental as a result of a successful payment for a car that does NOT
   * require manual confirmation (called from the Stripe webhook). The rental is
   * marked paid and AWAITING_PICKUP; the car is handed over later via QR scan.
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
      status: RentalStatus.AWAITING_PICKUP,
      isPaid: true,
    });

    await this.attachQrCode(rental);

    return rental;
  }

  /**
   * Marks an existing (confirmed) reservation as paid and ready for pickup.
   * Used by the webhook for the manual-confirmation pay-after-confirm flow.
   */
  async fulfilUnpaidReservation(rentalId: number, totalAmount?: string): Promise<Rental> {
    const rental = await this.rentalModel.findByPk(rentalId);
    if (!rental) {
      throw new NotFoundException(`Rental with ID ${rentalId} not found`);
    }

    // Idempotency: a re-delivered webhook must not re-process a paid rental.
    if (rental.isPaid) {
      return rental;
    }

    await rental.update({
      status: RentalStatus.AWAITING_PICKUP,
      isPaid: true,
      ...(totalAmount ? { total_amount: totalAmount } : {}),
    });

    await this.attachQrCode(rental);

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
