import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { PickupPoint } from '../../models/pickup-point.model';
import { CreatePickupPointDto } from './dto/create-pickup-point.dto';
import { UpdatePickupPointDto } from './dto/update-pickup-point.dto';
import { FindPickupPointsQueryDto } from './dto/find-pickup-points-query.dto';
import { City } from '../../models/city.model';
import { Company } from '../../models/company.model';

@Injectable()
export class PickupPointService {
  constructor(
    @InjectModel(PickupPoint)
    private pickupPointModel: typeof PickupPoint,
    @InjectModel(City)
    private cityModel: typeof City,
  ) {}

  async findAllByCompany(
    companyId: number,
    query: FindPickupPointsQueryDto,
  ): Promise<{ items: any[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      city,
      isSalon,
      sortBy = 'createDate',
      sortOrder = 'DESC',
    } = query;

    const offset = (page - 1) * limit;
    const where: WhereOptions = {
      companyId,
      ...(search
        ? {
            [Op.or]: [
              { name: { [Op.iLike]: `%${search}%` } },
              { address: { [Op.iLike]: `%${search}%` } },
            ],
          }
        : {}),
      ...(isSalon !== undefined ? { isSalon } : {}),
    };

    const include: any[] = [{ model: City, as: 'city', attributes: ['name'] }];
    if (city) {
      include[0].where = { name: { [Op.iLike]: `%${city}%` } };
    }

    // Adjust sortBy for city name if needed
    let order: any = [[sortBy, sortOrder]];
    if (sortBy === 'cityName') {
      order = [[{ model: City, as: 'city' }, 'name', sortOrder]];
    }

    const { rows, count } = await this.pickupPointModel.findAndCountAll({
      where,
      limit,
      offset,
      include,
      order,
    });

    return {
      items: rows.map((point) => point.get({ plain: true })),
      total: count,
      page,
      limit,
    };
  }

  async findAllForMap(companyId: number): Promise<PickupPoint[]> {
    return this.pickupPointModel.findAll({
      where: { companyId },
      include: [{ model: City, as: 'city', attributes: ['name'] }],
      attributes: ['id', 'name', 'address', 'mapLocation', 'isSalon', 'phone'],
    });
  }

  async findOne(id: number): Promise<PickupPoint> {
    const point = await this.pickupPointModel.findByPk(id, {
      include: [
        { model: City, as: 'city', attributes: ['name'] },
        { model: Company, as: 'company', attributes: ['id', 'name', 'logoUrl'] },
      ],
    });
    if (!point) {
      throw new NotFoundException(`PickupPoint with ID ${id} not found`);
    }
    return point;
  }

  async create(dto: CreatePickupPointDto, companyId: number): Promise<PickupPoint> {
    let cityId = dto.cityId;

    if (!cityId && dto.cityName) {
      const [city] = await this.cityModel.findOrCreate({
        where: { name: dto.cityName },
        defaults: { name: dto.cityName } as any,
      });
      cityId = city.id;
    }

    const { cityName, ...data } = dto;

    return this.pickupPointModel.create({
      ...data,
      cityId,
      companyId,
    } as any);
  }

  async update(id: number, dto: UpdatePickupPointDto): Promise<PickupPoint> {
    const point = await this.findOne(id);

    let cityId = dto.cityId;

    if (!cityId && dto.cityName) {
      const [city] = await this.cityModel.findOrCreate({
        where: { name: dto.cityName },
        defaults: { name: dto.cityName } as any,
      });
      cityId = city.id;
    }

    const { cityName, ...data } = dto;

    return point.update({
      ...data,
      cityId: cityId !== undefined ? cityId : point.cityId,
    });
  }

  async remove(id: number): Promise<void> {
    const point = await this.findOne(id);
    await point.destroy();
  }
}
