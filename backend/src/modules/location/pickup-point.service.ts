import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { PickupPoint } from '../../models/pickup-point.model';
import { CreatePickupPointDto } from './dto/create-pickup-point.dto';
import { UpdatePickupPointDto } from './dto/update-pickup-point.dto';
import { City } from '../../models/city.model';

@Injectable()
export class PickupPointService {
  constructor(
    @InjectModel(PickupPoint)
    private pickupPointModel: typeof PickupPoint,
  ) {}

  async findAllByCompany(companyId: number): Promise<PickupPoint[]> {
    return this.pickupPointModel.findAll({ 
      where: { companyId },
      include: [{ model: City, attributes: ['name'] }],
      order: [['createDate', 'DESC']]
    });
  }

  async findOne(id: number): Promise<PickupPoint> {
    const point = await this.pickupPointModel.findByPk(id, { 
      include: [{ model: City, attributes: ['name'] }] 
    });
    if (!point) {
      throw new NotFoundException(`PickupPoint with ID ${id} not found`);
    }
    return point;
  }

  async create(dto: CreatePickupPointDto, companyId: number): Promise<PickupPoint> {
    return this.pickupPointModel.create({
      ...dto,
      companyId,
    } as any);
  }

  async update(id: number, dto: UpdatePickupPointDto): Promise<PickupPoint> {
    const point = await this.findOne(id);
    return point.update(dto);
  }

  async remove(id: number): Promise<void> {
    const point = await this.findOne(id);
    await point.destroy();
  }
}
