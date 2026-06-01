import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../../models/user.model';
import { UserRole } from '../../enums/user-role.enum';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { Op, Sequelize, WhereOptions } from 'sequelize';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
  ) {}

  async findOne(id: number): Promise<User | null> {
    return this.userModel.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email } });
  }

  async create(userData: Partial<User>): Promise<User> {
    return this.userModel.create(userData as any);
  }

  async findAllEmployeesByCompany(
    companyId: number, 
    query: UserQueryDto
  ): Promise<{ items: User[]; total: number }> {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      role,
      sortBy = 'createDate',
      sortOrder = 'DESC'
    } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {
      companyId,
      role: role ? [role] : [UserRole.EMPLOYEE, UserRole.ADMIN, UserRole.OWNER],
      ...(search ? {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { surname: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          Sequelize.where(
            Sequelize.fn('concat', Sequelize.col('name'), ' ', Sequelize.col('surname')),
            { [Op.iLike]: `%${search}%` }
          )
        ]
      } : {})
    };

    const { rows, count } = await this.userModel.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
      attributes: { exclude: ['password'] },
    });

    return {
      items: rows.map(user => user.get({ plain: true })),
      total: count,
    };
  }

  async createEmployee(dto: CreateEmployeeDto, companyId: number): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      ...dto,
      password: hashedPassword,
      companyId,
      role: dto.role || UserRole.EMPLOYEE,
    } as any);

    const { password, ...result } = user.get({ plain: true });
    return result as any;
  }

  async updateEmployee(id: number, dto: UpdateEmployeeDto): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updateData: any = { ...dto };
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, 10);
    }

    await user.update(updateData);
    const { password, ...result } = user.get({ plain: true });
    return result as any;
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    await user.destroy();
  }
}
