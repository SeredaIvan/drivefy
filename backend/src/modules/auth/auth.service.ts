import { UserRole } from '@common/enums';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { CompanyService } from '../company/company.service';

import * as bcrypt from 'bcrypt';
import { User } from '../../models/user.model';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private companyService: CompanyService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user.get({ plain: true });
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      name: user.name,
      surname: user.surname,
      phone: user.phone,
      companyId: user.companyId,
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(userData: any) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: UserRole.CLIENT,
      companyId: null,
    });
    const { password, ...result } = user.get({ plain: true });
    return result;
  }

  async registerOwnerWithCompany(data: any) {
    const { company, ...userData } = data;

    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(userData.email);
    if (existingUser) {
      throw new UnauthorizedException(
        'Користувач з таким email вже існує. Будь ласка, увійдіть в акаунт.',
      );
    }

    // 1. Create User
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: UserRole.OWNER,
    });

    // 2. Create Company and Link
    const newCompany = await this.companyService.create(company);
    await user.update({ companyId: newCompany.id });

    const { password: _p, ...result } = user.get({ plain: true });
    return result;
  }
}
