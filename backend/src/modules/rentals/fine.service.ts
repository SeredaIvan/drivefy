import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, IsNumberString, IsOptional } from 'class-validator';
import { FineHistoryAction } from '@common/enums';
import { Fine } from '../../models/fine.model';
import { FineHistory } from '../../models/fine-history.model';
import { Rental } from '../../models/rental.model';
import { Car } from '../../models/car.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { User } from '../../models/user.model';
import { AuthUser } from '../../decorators/current-user.decorator';
import { FineChange } from '../../database/types/fine-history.types';

export class CreateFineDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  rentalId: number;

  @ApiProperty({ example: 'Speeding' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '500.00' })
  @IsNumberString()
  @IsNotEmpty()
  amount: string;
}

export class UpdateFineDto {
  @ApiProperty({ example: 'Speeding', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: '500.00', required: false })
  @IsNumberString()
  @IsOptional()
  amount?: string;
}

@Injectable()
export class FineService {
  constructor(
    @InjectModel(Fine)
    private fineModel: typeof Fine,
    @InjectModel(FineHistory)
    private fineHistoryModel: typeof FineHistory,
    @InjectModel(Rental)
    private rentalModel: typeof Rental,
  ) {}

  /** Loads a rental with its car and asserts it belongs to the staff member company. */
  private async assertRentalCompany(rentalId: number, user: AuthUser): Promise<Rental> {
    const rental = await this.rentalModel.findByPk(rentalId, {
      include: [{ model: Car, as: 'car' }],
    });
    if (!rental) {
      throw new NotFoundException(`Rental with ID ${rentalId} not found`);
    }
    if (!user.companyId || rental.car?.companyId !== user.companyId) {
      throw new ForbiddenException('Ця оренда належить іншій компанії');
    }
    return rental;
  }

  private async recordHistory(
    action: FineHistoryAction,
    fineId: number | null,
    rentalId: number,
    changes: Record<string, FineChange>,
    user: AuthUser,
  ): Promise<void> {
    await this.fineHistoryModel.create({
      action,
      fineId,
      rentalId,
      changes,
      changedById: user?.id ?? null,
    });
  }

  async findAll(): Promise<Fine[]> {
    return this.fineModel.findAll({ include: { all: true } });
  }

  /** All fines for the staff member company, with rental/car/client for display. */
  async findAllForCompany(user: AuthUser): Promise<Fine[]> {
    return this.fineModel.findAll({
      include: [
        {
          model: Rental,
          as: 'rental',
          required: true,
          include: [
            {
              model: Car,
              as: 'car',
              required: true,
              where: { companyId: user.companyId },
              include: [
                { model: CarBrand, as: 'carBrand' },
                { model: CarModel, as: 'carModel' },
              ],
            },
            { model: User, as: 'client' },
          ],
        },
      ],
      order: [['id', 'DESC']],
    });
  }

  /** Fines attached to a single rental (company-scoped). */
  async findByRental(rentalId: number, user: AuthUser): Promise<Fine[]> {
    await this.assertRentalCompany(rentalId, user);
    return this.fineModel.findAll({ where: { rentalId }, order: [['id', 'DESC']] });
  }

  async findOne(id: number): Promise<Fine> {
    const fine = await this.fineModel.findByPk(id, { include: { all: true } });
    if (!fine) {
      throw new NotFoundException(`Fine with ID ${id} not found`);
    }
    return fine;
  }

  async create(dto: CreateFineDto, user: AuthUser): Promise<Fine> {
    await this.assertRentalCompany(dto.rentalId, user);

    const fine = await this.fineModel.create(dto as any);

    await this.recordHistory(
      FineHistoryAction.CREATE,
      fine.id,
      fine.rentalId,
      {
        description: { after: fine.description },
        amount: { after: fine.amount },
      },
      user,
    );

    return fine;
  }

  async update(id: number, dto: UpdateFineDto, user: AuthUser): Promise<Fine> {
    const fine = await this.findOne(id);
    await this.assertRentalCompany(fine.rentalId, user);

    // Snapshot only the fields that actually change.
    const changes: Record<string, FineChange> = {};
    if (dto.description !== undefined && dto.description !== fine.description) {
      changes.description = { before: fine.description, after: dto.description };
    }
    if (dto.amount !== undefined && dto.amount !== fine.amount) {
      changes.amount = { before: fine.amount, after: dto.amount };
    }

    if (Object.keys(changes).length === 0) {
      throw new BadRequestException('Немає змін для збереження');
    }

    await fine.update(dto as any);
    await this.recordHistory(FineHistoryAction.UPDATE, fine.id, fine.rentalId, changes, user);

    return fine;
  }

  async remove(id: number, user: AuthUser): Promise<void> {
    const fine = await this.findOne(id);
    await this.assertRentalCompany(fine.rentalId, user);

    await this.recordHistory(
      FineHistoryAction.DELETE,
      fine.id,
      fine.rentalId,
      {
        description: { before: fine.description },
        amount: { before: fine.amount },
      },
      user,
    );

    await fine.destroy();
  }

  /** Audit trail for a single fine, newest first. */
  async getHistory(fineId: number): Promise<FineHistory[]> {
    return this.fineHistoryModel.findAll({
      where: { fineId },
      include: [{ model: User, as: 'changedBy' }],
      order: [['id', 'DESC']],
    });
  }
}
