import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Company } from '../../models/company.model';
import { User } from '../../models/user.model';
import { UserRole } from '../../enums/user-role.enum';
import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company)
    private companyModel: typeof Company,
    @InjectModel(User)
    private userModel: typeof User,
  ) {}

  async findAll(): Promise<Company[]> {
    return this.companyModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<Company> {
    const company = await this.companyModel.findByPk(id, { include: { all: true } });
    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    return company;
  }

  async create(dto: CreateCompanyDto): Promise<Company> {
    return this.companyModel.create(dto as any);
  }

  async createWithUser(dto: CreateCompanyDto, userId: number): Promise<Company> {
    const company = await this.companyModel.create(dto as any);
    
    await this.userModel.update(
      { companyId: company.id, role: UserRole.OWNER },
      { where: { id: userId } }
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
