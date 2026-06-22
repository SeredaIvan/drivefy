import { UserRole } from '@common/enums';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Company } from '../../models/company.model';
import { User } from '../../models/user.model';
import { PickupPoint } from '../../models/pickup-point.model';
import { City } from '../../models/city.model';

import { CreateCompanyDto } from './dto/create-company.dto';
import { FilesService } from '../files/files.service';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company)
    private companyModel: typeof Company,
    @InjectModel(User)
    private userModel: typeof User,
    private sequelize: Sequelize,
    private filesService: FilesService,
  ) {}

  /** Payout details are private to the company owner — never returned publicly. */
  private static readonly PAYOUT_FIELDS = [
    'payoutMethod',
    'payoutCardNumber',
    'payoutIban',
    'payoutCardHolder',
  ];

  async findAll(): Promise<Company[]> {
    const companies = await this.companyModel.findAll({
      attributes: { exclude: CompanyService.PAYOUT_FIELDS },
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

  async findOne(id: number, includePayout = false): Promise<Company> {
    const company = await this.companyModel.findByPk(id, {
      attributes: includePayout ? undefined : { exclude: CompanyService.PAYOUT_FIELDS },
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

  /** Owner-only view that includes private payout details. */
  async findMine(id: number): Promise<Company> {
    return this.findOne(id, true);
  }

  async existsByName(name: string): Promise<boolean> {
    const count = await this.companyModel.count({ where: { name } });
    return count > 0;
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
    const previousLogoUrl = company.logoUrl;

    const updated = await company.update(dto);

    // Remove the replaced logo file from disk (best-effort).
    if (dto.logoUrl && previousLogoUrl && previousLogoUrl !== dto.logoUrl) {
      await this.filesService.deleteFiles([previousLogoUrl]);
    }

    return updated;
  }

  async remove(id: number): Promise<void> {
    const company = await this.findOne(id);
    const logoUrl = company.logoUrl;
    await company.destroy();
    // Clean up the company logo file (best-effort).
    await this.filesService.deleteFiles([logoUrl]);
  }
}
