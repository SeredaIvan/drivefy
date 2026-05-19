import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Company } from '../../models/company.model';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsOptional, IsEmail } from 'class-validator';
import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company)
    private companyModel: typeof Company,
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

  async update(id: number, dto: Partial<CreateCompanyDto>): Promise<Company> {
    const company = await this.findOne(id);
    return company.update(dto);
  }

  async remove(id: number): Promise<void> {
    const company = await this.findOne(id);
    await company.destroy();
  }
}
