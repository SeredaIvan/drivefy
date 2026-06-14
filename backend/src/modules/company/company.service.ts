import { UserRole } from '@common/enums';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Company } from '../../models/company.model';
import { User } from '../../models/user.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';

import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company)
    private companyModel: typeof Company,
    @InjectModel(User)
    private userModel: typeof User,
    private sequelize: Sequelize,
  ) {}

  async findAll(): Promise<Company[]> {
    const companies = await this.companyModel.findAll({
      include: [
        {
          model: PickupPoint,
          include: [{ model: City, as: 'city' }],
        },
      ],
    });

    // Manually count cars for each company to avoid literal alias issues
    for (const company of companies) {
      const count = await this.companyModel.sequelize!.model('Car').count({
        where: { companyId: company.id },
      });
      company.setDataValue('carsCount', count);
    }

    return companies;
  }

  /** Total number of partner companies. Used by the homepage stats bar. */
  async count(): Promise<number> {
    return this.companyModel.count();
  }

  async findOne(id: number): Promise<Company> {
    const company = await this.companyModel.findByPk(id, {
      include: [
        {
          model: PickupPoint,
          include: [{ model: City, as: 'city' }],
        },
      ],
    });
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    // Manually count cars
    const count = await this.companyModel.sequelize!.model('Car').count({
      where: { companyId: id },
    });
    company.setDataValue('carsCount', count);

    return company;
  }

  async create(dto: CreateCompanyDto): Promise<Company> {
    return this.companyModel.create(dto as any);
  }

  async createWithUser(dto: CreateCompanyDto, userId: number): Promise<Company> {
    const company = await this.companyModel.create(dto as any);

    await this.userModel.update(
      { companyId: company.id, role: UserRole.OWNER },
      { where: { id: userId } },
    );

    return company;
  }

  async update(id: number, dto: Partial<CreateCompanyDto>): Promise<Company> {
    const company = await this.findOne(id);
    return company.update(dto);
  }

  async remove(id: number): Promise<void> {
    const company = await this.findOne(id);
    await company.destroy();
  }
}
