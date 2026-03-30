import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../../models/user.model';
import { Client } from '../../models/client.model';
import { Employee } from '../../models/employee.model';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { LoginDto } from './dto/login.dto';
import { Sequelize } from 'sequelize-typescript';
import { UserRole } from '../../enums/user-role.enum';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private sequelize: Sequelize,
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(Client)
    private clientModel: typeof Client,
    @InjectModel(Employee)
    private employeeModel: typeof Employee,
  ) {}

  async registerClient(dto: CreateClientDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.sequelize.transaction(async (t) => {
      const user = await this.userModel.create(
        {
          email: dto.email,
          password: hashedPassword,
          role: UserRole.CLIENT,
          name: dto.first_name,
          surname: dto.last_name,
          phone: dto.phone,
        },
        { transaction: t },
      );

      await this.clientModel.create(
        {
          first_name: dto.first_name,
          last_name: dto.last_name,
          phone: dto.phone,
          email: dto.email,
          driver_license_number: dto.driver_license_number,
          registration_date: new Date(),
          userId: user.id,
        },
        { transaction: t },
      );

      return {
        message: 'Client registered successfully',
        email: user.email,
      };
    });
  }

  async registerEmployee(dto: CreateEmployeeDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.sequelize.transaction(async (t) => {
      const user = await this.userModel.create(
        {
          email: dto.email,
          password: hashedPassword,
          role: UserRole.EMPLOYEE,
          name: dto.firstName,
          surname: dto.lastName,
          phone: '', // Phone might be missing in Employee DTO, setting empty string
        },
        { transaction: t },
      );

      await this.employeeModel.create(
        {
          firstName: dto.firstName,
          lastName: dto.lastName,
          position: dto.position,
          pickupPointId: dto.pickupPointId,
          hireDate: dto.hireDate ? new Date(dto.hireDate) : new Date(),
          userId: user.id,
        },
        { transaction: t },
      );

      return {
        message: 'Employee registered successfully',
        email: user.email,
      };
    });
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
