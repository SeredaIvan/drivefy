import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions, Includeable, Order } from 'sequelize';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { CarType } from '../../models/car-type.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';
import { Insurance } from '../../models/insurance.model';
import { FuelType } from '../../models/fuel-type.model';
import { TransmissionType } from '../../models/transmission-type.model';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FindCarsQueryDto } from './dto/find-cars-query.dto';
import { CarStatus } from '@common/types';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car)
    private carModel: typeof Car,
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
    query: FindCarsQueryDto,
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 30,
      brand,
      model,
      brandId,
      modelId,
      companyId,
      licensePlate,
      status,
      typeId,
      pickupPointId,
      fuelTypeId,
      transmissionTypeId,
      popularSort,
      search,
      sortBy,
      sortOrder = 'DESC',
    } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {};
    const include: Includeable[] = [
      { model: CarBrand, as: 'carBrand' },
      { model: CarModel, as: 'carModel' },
      { model: CarType, as: 'type' },
      { model: PickupPoint, as: 'pickupPoint' },
      { model: Insurance, as: 'insurance' },
      { model: FuelType, as: 'fuelType' },
      { model: TransmissionType, as: 'transmissionType' },
    ];

    if (brandId) where.brandId = brandId;
    if (modelId) where.modelId = modelId;
    if (companyId) where.companyId = companyId;
    if (status) where.status = status;
    if (typeId) where.typeId = typeId;
    if (pickupPointId) where.pickupPointId = pickupPointId;
    if (fuelTypeId) where.fuelTypeId = fuelTypeId;
    if (transmissionTypeId) where.transmissionTypeId = transmissionTypeId;
    if (licensePlate) where.licensePlate = { [Op.like]: `%${licensePlate}%` };

    if (search) {
      (where as any)[Op.or] = [
        { licensePlate: { [Op.iLike]: `%${search}%` } },
        { '$carBrand.name$': { [Op.iLike]: `%${search}%` } },
        { '$carModel.name$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    // Handle string searches for brand and model via associations
    if (brand) {
      const brandInclude = include.find((i) => (i as any).as === 'carBrand');
      if (brandInclude) {
        (brandInclude as any).where = { name: { [Op.like]: `%${brand}%` } };
      }
    }
    if (model) {
      const modelInclude = include.find((i) => (i as any).as === 'carModel');
      if (modelInclude) {
        (modelInclude as any).where = { name: { [Op.like]: `%${model}%` } };
      }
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
    });

    return {
      items: rows.map((car) => car.get({ plain: true })),
      total: count,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Car> {
    const car = await this.carModel.findByPk(id, {
      include: [
        { model: CarBrand, as: 'carBrand' },
        { model: CarModel, as: 'carModel' },
        { model: CarType, as: 'type' },
        { model: PickupPoint, as: 'pickupPoint' },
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
    
    return car.update(updateCarDto);
  }

  async remove(id: string): Promise<void> {
    const car = await this.findOne(id);
    await car.destroy();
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
}
