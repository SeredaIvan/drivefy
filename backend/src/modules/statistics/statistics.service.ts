import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { fn, col, Op, WhereOptions } from 'sequelize';
import { CarStatus, RentalStatus, UserRole } from '@common/enums';
import { Car } from '../../models/car.model';
import { Rental } from '../../models/rental.model';
import { Review } from '../../models/review.model';
import { Expense } from '../../models/expense.model';
import { User } from '../../models/user.model';
import { CarBrand } from '../../models/car-brand.model';
import { CarModel } from '../../models/car-model.model';
import { AuthUser } from '../../decorators/current-user.decorator';

export type StatsPeriod = 'day' | 'month' | 'quarter' | 'year';
const PERIODS: StatsPeriod[] = ['day', 'month', 'quarter', 'year'];

export interface ChartPoint {
  date: string;
  value: number;
}

@Injectable()
export class StatisticsService {
  constructor(
    @InjectModel(Car) private carModel: typeof Car,
    @InjectModel(Rental) private rentalModel: typeof Rental,
    @InjectModel(Review) private reviewModel: typeof Review,
    @InjectModel(Expense) private expenseModel: typeof Expense,
  ) {}

  /**
   * Cars are the company anchor: rentals, reviews and revenue are all scoped by
   * joining through the car's `companyId`. A global ADMIN sees everything.
   */
  private carCompanyWhere(user: AuthUser): WhereOptions {
    return user.role === UserRole.ADMIN ? {} : { companyId: user.companyId };
  }

  private carInclude(user: AuthUser) {
    return {
      model: Car,
      as: 'car',
      attributes: [],
      where: this.carCompanyWhere(user),
      required: true,
    };
  }

  private resolvePeriod(period?: string): StatsPeriod {
    return PERIODS.includes(period as StatsPeriod) ? (period as StatsPeriod) : 'month';
  }

  async getOverview(user: AuthUser) {
    const carWhere = this.carCompanyWhere(user);

    const [total, available, rented, maintenance, insuranceExpired] = await Promise.all([
      this.carModel.count({ where: carWhere }),
      this.carModel.count({ where: { ...carWhere, status: CarStatus.AVAILABLE } }),
      this.carModel.count({ where: { ...carWhere, status: CarStatus.RENTED } }),
      this.carModel.count({ where: { ...carWhere, status: CarStatus.MAINTENANCE } }),
      this.carModel.count({
        where: { ...carWhere, insuranceExpiryDate: { [Op.lt]: new Date() } },
      }),
    ]);

    const activeRentals = await this.rentalModel.count({
      where: { status: RentalStatus.ACTIVE },
      include: [this.carInclude(user)],
    });

    const turnoverRow = (await this.rentalModel.findOne({
      attributes: [[fn('COALESCE', fn('SUM', col('total_amount')), 0), 'turnover']],
      where: { isPaid: true },
      include: [this.carInclude(user)],
      raw: true,
    })) as unknown as { turnover: string | number } | null;
    const turnover = Number(turnoverRow?.turnover ?? 0);

    const expensesRow = (await this.expenseModel.findOne({
      attributes: [[fn('COALESCE', fn('SUM', col('amount')), 0), 'expenses']],
      include: [this.carInclude(user)],
      raw: true,
    })) as unknown as { expenses: string | number } | null;
    const expenses = Number(expensesRow?.expenses ?? 0);

    const profit = Math.round((turnover - expenses) * 100) / 100;

    const totalReviews = await this.reviewModel.count({ include: [this.carInclude(user)] });
    const satisfied =
      totalReviews > 0
        ? await this.reviewModel.count({
            where: { rating: { [Op.gte]: 4 } },
            include: [this.carInclude(user)],
          })
        : 0;
    const satisfactionPercentage =
      totalReviews > 0 ? Math.round((satisfied / totalReviews) * 100) : 0;

    return {
      cars: { total, available, rented, maintenance, insuranceExpired },
      activeRentals,
      turnover,
      expenses,
      profit,
      satisfactionPercentage,
      totalReviews,
    };
  }

  async getRentalsChart(user: AuthUser, periodRaw?: string): Promise<ChartPoint[]> {
    const period = this.resolvePeriod(periodRaw);
    const bucket = fn('date_trunc', period, col('start_date'));

    const rows = (await this.rentalModel.findAll({
      attributes: [
        [bucket, 'date'],
        [fn('COUNT', col('Rental.id')), 'value'],
      ],
      include: [this.carInclude(user)],
      group: [bucket],
      order: [[bucket, 'ASC']],
      raw: true,
    })) as unknown as Array<{ date: Date; value: string }>;

    return rows.map((r) => ({ date: new Date(r.date).toISOString(), value: Number(r.value) }));
  }

  async getRevenueChart(user: AuthUser, periodRaw?: string): Promise<ChartPoint[]> {
    const period = this.resolvePeriod(periodRaw);
    const bucket = fn('date_trunc', period, col('start_date'));

    const rows = (await this.rentalModel.findAll({
      attributes: [
        [bucket, 'date'],
        [fn('COALESCE', fn('SUM', col('total_amount')), 0), 'value'],
      ],
      where: { isPaid: true },
      include: [this.carInclude(user)],
      group: [bucket],
      order: [[bucket, 'ASC']],
      raw: true,
    })) as unknown as Array<{ date: Date; value: string }>;

    return rows.map((r) => ({ date: new Date(r.date).toISOString(), value: Number(r.value) }));
  }

  async getExpensesChart(user: AuthUser, periodRaw?: string): Promise<ChartPoint[]> {
    const period = this.resolvePeriod(periodRaw);
    const bucket = fn('date_trunc', period, col('date'));

    const rows = (await this.expenseModel.findAll({
      attributes: [
        [bucket, 'date'],
        [fn('COALESCE', fn('SUM', col('amount')), 0), 'value'],
      ],
      include: [this.carInclude(user)],
      group: [bucket],
      order: [[bucket, 'ASC']],
      raw: true,
    })) as unknown as Array<{ date: Date; value: string }>;

    return rows.map((r) => ({ date: new Date(r.date).toISOString(), value: Number(r.value) }));
  }

  async getRecentReviews(user: AuthUser): Promise<Review[]> {
    return this.reviewModel.findAll({
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'surname'] },
        {
          model: Car,
          as: 'car',
          attributes: ['id'],
          where: this.carCompanyWhere(user),
          required: true,
          include: [
            { model: CarBrand, as: 'carBrand', attributes: ['name'] },
            { model: CarModel, as: 'carModel', attributes: ['name'] },
          ],
        },
      ],
      order: [['date', 'DESC']],
      limit: 8,
    });
  }
}
