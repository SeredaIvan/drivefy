import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../backend/src/models/user.model';
import { UserRole } from '../backend/src/enums/user-role.enum';
import { PickupPoint } from '../backend/src/models/pickup-point.model';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
  ) {}

  async findAll(role?: UserRole): Promise<User[]> {
    const where: any = {};
    if (role) {
      where.role = role;
    }
    return this.userModel.findAll({ 
      where, 
      include: [
        { model: PickupPoint, as: 'salon' }
      ] 
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userModel.findByPk(id, { 
      include: [
        { model: PickupPoint, as: 'salon' }
      ] 
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email } });
  }

  async create(userData: any): Promise<User> {
    return this.userModel.create(userData);
  }

  async update(id: number, userData: any): Promise<User> {
    const user = await this.findOne(id);
    return user.update(userData);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await user.destroy();
  }
}
