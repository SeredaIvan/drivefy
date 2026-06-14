import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserRole } from '@common/enums';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

@ApiTags('Statistics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN)
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Dashboard overview metrics',
    description:
      'Car breakdown, active rentals, total paid revenue and customer satisfaction, scoped to the company (global for admin).',
  })
  getOverview(@CurrentUser() user: AuthUser) {
    return this.statisticsService.getOverview(user);
  }

  @Get('charts/rentals')
  @ApiOperation({ summary: 'Rentals grouped over time' })
  @ApiQuery({ name: 'period', required: false, enum: ['day', 'month', 'quarter', 'year'] })
  getRentalsChart(@CurrentUser() user: AuthUser, @Query('period') period?: string) {
    return this.statisticsService.getRentalsChart(user, period);
  }

  @Get('charts/revenue')
  @ApiOperation({ summary: 'Paid revenue grouped over time' })
  @ApiQuery({ name: 'period', required: false, enum: ['day', 'month', 'quarter', 'year'] })
  getRevenueChart(@CurrentUser() user: AuthUser, @Query('period') period?: string) {
    return this.statisticsService.getRevenueChart(user, period);
  }

  @Get('charts/expenses')
  @ApiOperation({ summary: 'Expenses grouped over time' })
  @ApiQuery({ name: 'period', required: false, enum: ['day', 'month', 'quarter', 'year'] })
  getExpensesChart(@CurrentUser() user: AuthUser, @Query('period') period?: string) {
    return this.statisticsService.getExpensesChart(user, period);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Latest reviews for the company cars' })
  getRecentReviews(@CurrentUser() user: AuthUser) {
    return this.statisticsService.getRecentReviews(user);
  }
}
