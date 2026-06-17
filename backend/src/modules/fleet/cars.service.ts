import { RentalStatus, CarStatus, DisabledRangeType } from '@common/enums';
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Includeable, literal } from 'sequelize';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { CarType } from '../../models/car-type.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';
import { Insurance } from '../../models/insurance.model';
import { FuelType } from '../../models/fuel-type.model';
import { TransmissionType } from '../../models/transmission-type.model';
import { Rental } from '../../models/rental.model';
import { MaintenanceRecord } from '../../models/maintenance-record.model';

import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FindCarsQueryDto } from './dto/find-cars-query.dto';
import { FilesService } from '../files/files.service';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car)
    private carModel: typeof Car,
    private filesService: FilesService,
  ) {}

  private validateInsurance(status: CarStatus, data: any) {
    if (status === CarStatus.AVAILABLE) {
      const { insuranceCompanyName, insurancePolicyNumber, insuranceExpiryDate } = data;

      if (!insuranceCompanyName || !insurancePolicyNumber || !insuranceExpiryDate) {
        throw new BadRequestException(
          'Available cars must have insurance information (Company, Policy Number, and Expiry Date)',
        );
      }

      const expiry = new Date(insuranceExpiryDate);
      const now = new Date();
      now.setHours(0, 0, 0, 0); // Start of today

      if (isNaN(expiry.getTime()) || expiry < now) {
        throw new BadRequestException('Insurance must be valid and not expired for available cars');
      }
    }
  }

  async findAll(
    query: FindCarsQueryDto & {
      ids?: any;
      brandId?: any;
      modelId?: any;
      fuelTypeId?: any;
      transmissionTypeId?: any;
      typeId?: any;
    },
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 30,
      ids,
      brandIds,
      brandId,
      modelIds,
      modelId,
      companyId,
      licensePlate,
      status,
      typeIds,
      typeId,
      cityId,
      pickupPointId,
      fuelTypeIds,
      fuelTypeId,
      transmissionTypeIds,
      transmissionTypeId,
      minPrice,
      maxPrice,
      minEngineCapacity,
      maxEngineCapacity,
      popularSort,
      search,
      startDate,
      endDate,
      sortBy,
      sortOrder = 'DESC',
    } = query;
    const offset = (page - 1) * limit;

    const where: any = {};
    let availabilityReplacements: Record<string, string> | undefined;

    // Helper to combine singular and plural ID filters
    const getFilterIds = (plural?: any[], singular?: any): number[] | undefined => {
      const idsArr: number[] = [];
      if (Array.isArray(plural)) idsArr.push(...plural);
      else if (plural) idsArr.push(Number(plural));

      if (Array.isArray(singular)) idsArr.push(...singular);
      else if (singular) idsArr.push(Number(singular));

      const uniqueIds = [...new Set(idsArr)].filter((id) => !isNaN(id));
      return uniqueIds.length > 0 ? uniqueIds : undefined;
    };

    // Support uuid array for `ids`
    if (ids) {
      const idsArr = Array.isArray(ids) ? ids : [ids];
      if (idsArr.length > 0) {
        where.id = { [Op.in]: idsArr };
      }
    }

    const bIds = getFilterIds(brandIds, brandId);
    if (bIds) where.brandId = bIds.length > 1 ? { [Op.in]: bIds } : bIds[0];

    const mIds = getFilterIds(modelIds, modelId);
    if (mIds) where.modelId = mIds.length > 1 ? { [Op.in]: mIds } : mIds[0];

    const fIds = getFilterIds(fuelTypeIds, fuelTypeId);
    if (fIds) where.fuelTypeId = fIds.length > 1 ? { [Op.in]: fIds } : fIds[0];

    const tIds = getFilterIds(transmissionTypeIds, transmissionTypeId);
    if (tIds) where.transmissionTypeId = tIds.length > 1 ? { [Op.in]: tIds } : tIds[0];

    const tyIds = getFilterIds(typeIds, typeId);
    if (tyIds) where.typeId = tyIds.length > 1 ? { [Op.in]: tyIds } : tyIds[0];

    // 2. Direct equality filters
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    if (pickupPointId) where.pickupPointId = pickupPointId;

    // 3. String match filters
    if (licensePlate) where.licensePlate = { [Op.iLike]: `%${licensePlate}%` };

    // 4. Price range
    if (minPrice || maxPrice) {
      where.dailyPrice = {};
      if (minPrice) where.dailyPrice[Op.gte] = minPrice;
      if (maxPrice) where.dailyPrice[Op.lte] = maxPrice;
    }

    // 5. Engine Capacity range
    if (minEngineCapacity || maxEngineCapacity) {
      where.engineCapacity = {};
      if (minEngineCapacity) where.engineCapacity[Op.gte] = minEngineCapacity;
      if (maxEngineCapacity) where.engineCapacity[Op.lte] = maxEngineCapacity;
    }

    // 6. Date availability — exclude cars busy in [startDate, endDate]. Applied
    // only when BOTH dates are given. Mirrors `assertDatesBookable` semantics:
    // non-cancelled rentals and maintenance windows block the day-inclusive
    // range, and the insurance must still be valid through the end date.
    //
    // Comparisons stay on the raw timestamptz columns (index-friendly) but use
    // an exclusive next-day upper bound so day-granularity is correct: an
    // existing booking conflicts when `start < endDate+1day && end >= startDate`.
    if (startDate && endDate) {
      const startDay = new Date(`${startDate}T00:00:00.000Z`);
      const endDay = new Date(`${endDate}T00:00:00.000Z`);
      if (Number.isNaN(startDay.getTime()) || Number.isNaN(endDay.getTime())) {
        throw new BadRequestException('Invalid availability dates');
      }
      if (endDay < startDay) {
        throw new BadRequestException('endDate must be on or after startDate');
      }

      const endNext = new Date(endDay);
      endNext.setUTCDate(endNext.getUTCDate() + 1);
      const endNextStr = endNext.toISOString().slice(0, 10);

      const busyCarIds = literal(`(
        SELECT "carId" FROM "rentals"
          WHERE "status" != :cancelledStatus
            AND "start_date" < :availEndNext
            AND "end_date" >= :availStart
        UNION
        SELECT "carId" FROM "maintenance_records"
          WHERE "dateStart" < :availEndNext
            AND "dateEnd" >= :availStart
      )`);

      const idCondition = where.id && typeof where.id === 'object' ? where.id : {};
      idCondition[Op.notIn] = busyCarIds;
      where.id = idCondition;

      // Insurance must cover the whole rental window (null = no expiry on record).
      where[Op.and] = [
        ...(where[Op.and] ?? []),
        {
          [Op.or]: [{ insuranceExpiryDate: null }, { insuranceExpiryDate: { [Op.gte]: endDate } }],
        },
      ];

      availabilityReplacements = {
        cancelledStatus: RentalStatus.CANCELLED,
        availStart: startDate,
        availEndNext: endNextStr,
      };
    }

    const include: Includeable[] = [
      { model: CarBrand, as: 'carBrand' },
      { model: CarModel, as: 'carModel' },
      { model: CarType, as: 'type' },
      {
        model: PickupPoint,
        as: 'pickupPoint',
        where: cityId ? { cityId } : undefined,
        required: !!cityId,
        include: [{ model: City, as: 'city' }],
      },
      { model: Insurance, as: 'insurance' },
      { model: FuelType, as: 'fuelType' },
      { model: TransmissionType, as: 'transmissionType' },
    ];

    if (search) {
      where[Op.or] = [
        { licensePlate: { [Op.iLike]: `%${search}%` } },
        { '$carBrand.name$': { [Op.iLike]: `%${search}%` } },
        { '$carModel.name$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const order: any[] = [];

    // Add primary popularity sort if requested
    if (popularSort !== undefined) {
      const popField = popularSort === 'ordersCount' ? 'ordersCount' : 'viewsCount';
      order.push([popField, 'DESC']);
    }

    if (sortBy) {
      if (sortBy.includes('.')) {
        const parts = sortBy.split('.');
        let assocModel;
        let as;
        if (parts[0] === 'type') {
          assocModel = CarType;
          as = 'type';
        } else if (parts[0] === 'carBrand') {
          assocModel = CarBrand;
          as = 'carBrand';
        } else if (parts[0] === 'carModel') {
          assocModel = CarModel;
          as = 'carModel';
        } else if (parts[0] === 'pickupPoint') {
          assocModel = PickupPoint;
          as = 'pickupPoint';
        }

        if (assocModel) {
          order.push([{ model: assocModel, as }, parts[1], sortOrder]);
        } else {
          order.push([...parts, sortOrder]);
        }
      } else {
        order.push([sortBy, sortOrder]);
      }
    } else {
      order.push(['id', 'DESC']);
    }

    const { rows, count } = await this.carModel.findAndCountAll({
      where,
      limit,
      offset,
      include,
      distinct: true,
      order,
      ...(availabilityReplacements ? { replacements: availabilityReplacements } : {}),
    });

    return {
      items: rows.map((car) => car.get({ plain: true })),
      total: count,
      page,
      limit,
    };
  }

  /** Total number of cars in the catalog. Used by the homepage stats bar. */
  async count(): Promise<number> {
    return this.carModel.count();
  }

  async findOne(id: string): Promise<Car> {
    const car = await this.carModel.findByPk(id, {
      include: [
        { model: CarBrand, as: 'carBrand' },
        { model: CarModel, as: 'carModel' },
        { model: CarType, as: 'type' },
        {
          model: PickupPoint,
          as: 'pickupPoint',
          include: [{ model: City, as: 'city' }],
        },
        { model: Insurance, as: 'insurance' },
        { model: FuelType, as: 'fuelType' },
        { model: TransmissionType, as: 'transmissionType' },
      ],
    });
    if (!car) {
      throw new NotFoundException(`Car with ID ${id} not found`);
    }
    return car;
  }

  async create(createCarDto: CreateCarDto): Promise<Car> {
    this.validateInsurance(createCarDto.status, createCarDto);
    return this.carModel.create(createCarDto as any);
  }

  async update(id: string, updateCarDto: UpdateCarDto): Promise<Car> {
    const car = await this.findOne(id);

    const newStatus = updateCarDto.status || car.status;
    const mergedData = {
      ...car.get({ plain: true }),
      ...updateCarDto,
    };

    this.validateInsurance(newStatus, mergedData);

    const previousImages = car.images ?? [];
    const updated = await car.update(updateCarDto);

    // Delete image files that were removed from the gallery (best-effort).
    if (updateCarDto.images) {
      const removed = previousImages.filter((p) => !updateCarDto.images!.includes(p));
      await this.filesService.deleteFiles(removed);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const car = await this.findOne(id);
    const orphaned = [...(car.images ?? []), car.imageUrl];
    await car.destroy();
    // Clean up all image files belonging to the deleted car (best-effort).
    await this.filesService.deleteFiles(orphaned);
  }

  async updateStatus(id: string, status: CarStatus): Promise<Car> {
    const car = await this.findOne(id);
    this.validateInsurance(status, car.get({ plain: true }));
    return car.update({ status });
  }

  async findPopularByCity(cityId: number, limit = 10): Promise<Car[]> {
    return this.carModel.findAll({
      include: [
        { model: CarBrand, as: 'carBrand' },
        { model: CarModel, as: 'carModel' },
        { model: CarType, as: 'type' },
        {
          model: PickupPoint,
          as: 'pickupPoint',
          where: { cityId },
          required: true,
        },
        { model: FuelType, as: 'fuelType' },
        { model: TransmissionType, as: 'transmissionType' },
      ],
      order: [
        ['viewsCount', 'DESC'],
        [{ model: CarBrand, as: 'carBrand' }, 'name', 'ASC'],
        [{ model: CarModel, as: 'carModel' }, 'name', 'ASC'],
      ],
      limit,
    });
  }

  /**
   * Date-based availability check. The car's *status* (e.g. RENTED) is purely
   * informational and never blocks a booking — only concrete constraints do:
   * existing (non-cancelled) rentals, maintenance windows, the insurance expiry
   * date, and past dates.
   */
  async assertDatesBookable(
    carId: string,
    startDate: string,
    endDate: string,
    excludeRentalId?: number,
  ): Promise<void> {
    const car = await this.carModel.findByPk(carId, {
      include: [
        {
          model: Rental,
          as: 'rentals',
          where: {
            status: { [Op.ne]: RentalStatus.CANCELLED },
            // When re-validating an existing reservation (e.g. paying after
            // confirmation), it must not count itself as a conflicting booking.
            ...(excludeRentalId ? { id: { [Op.ne]: excludeRentalId } } : {}),
          },
          required: false,
        },
        { model: MaintenanceRecord, as: 'maintenanceRecords', required: false },
      ],
    });

    if (!car) {
      throw new NotFoundException(`Car with ID ${carId} not found`);
    }

    const toDay = (d: Date | string): number => {
      const date = new Date(d);
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    };

    const start = toDay(startDate);
    const end = toDay(endDate);
    const today = toDay(new Date());

    if (Number.isNaN(start) || Number.isNaN(end)) {
      throw new BadRequestException('Invalid booking dates');
    }
    if (end < start) {
      throw new BadRequestException('End date must be on or after start date');
    }
    if (start < today) {
      throw new BadRequestException('Cannot book dates in the past');
    }

    // Insurance must cover the entire rental period.
    if (car.insuranceExpiryDate) {
      const expiry = toDay(car.insuranceExpiryDate);
      if (end > expiry) {
        throw new BadRequestException('Booking period exceeds the car insurance validity');
      }
    }

    const blocked: { from: number; to: number }[] = [
      ...(car.rentals ?? []).map((r) => ({ from: toDay(r.start_date), to: toDay(r.end_date) })),
      ...(car.maintenanceRecords ?? []).map((m) => ({
        from: toDay(m.dateStart),
        to: toDay(m.dateEnd),
      })),
    ];

    const overlaps = blocked.some((range) => start <= range.to && end >= range.from);
    if (overlaps) {
      throw new BadRequestException(
        'Selected dates overlap with an existing booking or maintenance',
      );
    }
  }

  async incrementViewCount(id: string): Promise<void> {
    const car = await this.carModel.findByPk(id);
    if (!car) throw new NotFoundException(`Car with ID ${id} not found`);
    await car.increment('viewsCount');
  }

  async getDisabledRanges(
    id: string,
  ): Promise<{ dateFrom: string; dateTo: string; type: DisabledRangeType }[]> {
    const car = await this.carModel.findByPk(id, {
      include: [
        {
          model: Rental,
          as: 'rentals',
          where: {
            status: { [Op.ne]: RentalStatus.CANCELLED },
          },
          required: false,
        },
        {
          model: MaintenanceRecord,
          as: 'maintenanceRecords',
          required: false,
        },
      ],
    });

    if (!car) {
      throw new NotFoundException(`Car with ID ${id} not found`);
    }

    const disabledRanges: { dateFrom: string; dateTo: string; type: DisabledRangeType }[] = [];

    if (car.rentals) {
      car.rentals.forEach((rental) => {
        disabledRanges.push({
          dateFrom: rental.start_date.toString(),
          dateTo: rental.end_date.toString(),
          type: DisabledRangeType.RENTAL,
        });
      });
    }

    if (car.maintenanceRecords) {
      car.maintenanceRecords.forEach((record) => {
        disabledRanges.push({
          dateFrom: record.dateStart.toString(),
          dateTo: record.dateEnd.toString(),
          type: DisabledRangeType.MAINTENANCE,
        });
      });
    }

    if (car.insuranceExpiryDate) {
      const expiryDay = new Date(car.insuranceExpiryDate);
      expiryDay.setDate(expiryDay.getDate() + 1);
      const dateFrom = expiryDay.toISOString().split('T')[0];
      disabledRanges.push({
        dateFrom,
        dateTo: '2099-12-31',
        type: DisabledRangeType.INSURANCE,
      });
    }

    return disabledRanges;
  }
}
