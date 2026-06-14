import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsNumberString,
  IsOptional,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { ExpenseCategory, UserRole } from '@common/enums';
import { Expense } from '../../models/expense.model';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { AuthUser } from '../../decorators/current-user.decorator';

export class CreateExpenseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  @IsNotEmpty()
  carId: string;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  rentalId?: number;

  @ApiProperty({ enum: ExpenseCategory, example: ExpenseCategory.FUEL })
  @IsEnum(ExpenseCategory)
  category: ExpenseCategory;

  @ApiPropertyOptional({ example: 'Заправка повного баку' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '300.00' })
  @IsNumberString()
  @IsNotEmpty()
  amount: string;

  @ApiPropertyOptional({ example: '2026-06-14T10:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  date?: string;
}

export class UpdateExpenseDto {
  @ApiPropertyOptional({ enum: ExpenseCategory })
  @IsEnum(ExpenseCategory)
  @IsOptional()
  category?: ExpenseCategory;

  @ApiPropertyOptional({ example: 'Заправка' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: '300.00' })
  @IsNumberString()
  @IsOptional()
  amount?: string;
}

@Injectable()
export class ExpenseService {
  constructor(
    @InjectModel(Expense)
    private expenseModel: typeof Expense,
    @InjectModel(Car)
    private carModel: typeof Car,
  ) {}

  /** Loads a car and asserts it belongs to the staff member company (admin = global). */
  private async assertCarCompany(carId: string, user: AuthUser): Promise<Car> {
    const car = await this.carModel.findByPk(carId);
    if (!car) {
      throw new NotFoundException(`Car with ID ${carId} not found`);
    }
    if (user.role !== UserRole.ADMIN && car.companyId !== user.companyId) {
      throw new ForbiddenException('Це авто належить іншій компанії');
    }
    return car;
  }

  private readonly carScopeInclude = (user: AuthUser) => ({
    model: Car,
    as: 'car',
    required: true,
    where: user.role === UserRole.ADMIN ? {} : { companyId: user.companyId },
    include: [
      { model: CarBrand, as: 'carBrand' },
      { model: CarModel, as: 'carModel' },
    ],
  });

  async findByRental(rentalId: number, user: AuthUser): Promise<Expense[]> {
    return this.expenseModel.findAll({
      where: { rentalId },
      include: [this.carScopeInclude(user)],
      order: [['id', 'DESC']],
    });
  }

  async findByCar(carId: string, user: AuthUser): Promise<Expense[]> {
    await this.assertCarCompany(carId, user);
    return this.expenseModel.findAll({
      where: { carId },
      order: [['id', 'DESC']],
    });
  }

  async findAllForCompany(user: AuthUser): Promise<Expense[]> {
    return this.expenseModel.findAll({
      include: [this.carScopeInclude(user)],
      order: [['id', 'DESC']],
    });
  }

  async findOne(id: number): Promise<Expense> {
    const expense = await this.expenseModel.findByPk(id);
    if (!expense) {
      throw new NotFoundException(`Expense with ID ${id} not found`);
    }
    return expense;
  }

  async create(dto: CreateExpenseDto, user: AuthUser): Promise<Expense> {
    await this.assertCarCompany(dto.carId, user);
    return this.expenseModel.create({
      carId: dto.carId,
      rentalId: dto.rentalId ?? null,
      category: dto.category,
      description: dto.description ?? null,
      amount: dto.amount,
      date: dto.date ? new Date(dto.date) : new Date(),
      createdBy: user.id,
    });
  }

  async update(id: number, dto: UpdateExpenseDto, user: AuthUser): Promise<Expense> {
    const expense = await this.findOne(id);
    await this.assertCarCompany(expense.carId, user);
    return expense.update(dto as Partial<Expense>);
  }

  async remove(id: number, user: AuthUser): Promise<void> {
    const expense = await this.findOne(id);
    await this.assertCarCompany(expense.carId, user);
    await expense.destroy();
  }
}
