import { UserRole } from '@common/enums';
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UniqueConstraintError } from 'sequelize';
import { UsersService } from '../users/users.service';
import { CompanyService } from '../company/company.service';

import * as bcrypt from 'bcrypt';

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

    const existingUser = await this.usersService.findByEmail(userData.email);
    if (existingUser) {
      throw new UnauthorizedException(
        'Користувач з таким email вже існує. Будь ласка, увійдіть в акаунт.',
      );
    }

    // Check company name availability before creating anything to avoid orphaned users.
    const nameConflict = await this.companyService.existsByName(company.name);
    if (nameConflict) {
      throw new ConflictException(
        `Компанія з назвою "${company.name}" вже існує. Оберіть іншу назву.`,
      );
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: UserRole.OWNER,
    });

    try {
      const newCompany = await this.companyService.create(company);
      await user.update({ companyId: newCompany.id });
    } catch (err) {
      // Race condition: another request created the same company between our check and insert.
      await user.destroy();
      if (err instanceof UniqueConstraintError) {
        throw new ConflictException(
          `Компанія з назвою "${company.name}" вже існує. Оберіть іншу назву.`,
        );
      }
      throw err;
    }

    const { password: _p, ...result } = user.get({ plain: true });
    return result;
  }
}
