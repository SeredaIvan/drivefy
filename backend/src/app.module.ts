import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as path from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { FleetModule } from './modules/fleet/fleet.module';
import { RentalModule } from './modules/rentals/rental.module';
import { CompanyModule } from './modules/company/company.module';
import { LocationModule } from './modules/location/location.module';
import { FinanceModule } from './modules/finance/finance.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { FilesModule } from './modules/files/files.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { ExpenseModule } from './modules/expenses/expense.module';

import { User } from './models/user.model';
import { CarType } from './models/car-type.model';
import { Car } from './models/car.model';
import { Fine } from './models/fine.model';
import { FineHistory } from './models/fine-history.model';
import { Insurance } from './models/insurance.model';
import { MaintenanceRecord } from './models/maintenance-record.model';
import { Payment } from './models/payment.model';
import { Rental } from './models/rental.model';
import { Review } from './models/review.model';
import { PickupPoint } from './models/pickup-point.model';
import { City } from './models/city.model';
import { Company } from './models/company.model';
import { CarBrand } from './models/car-brand.model';
import { CarModel } from './models/car-model.model';
import { FuelType } from './models/fuel-type.model';
import { TransmissionType } from './models/transmission-type.model';
import { Favorite } from './models/favorite.model';
import { UserPaymentMethod } from './models/user-payment-method.model';
import { Expense } from './models/expense.model';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { StripeModule } from './modules/stripe/stripe.module';
import { WebhookModule } from './modules/webhooks/webhook.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        dialect: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'app'),
        password: configService.get<string>('DB_PASSWORD', '!ChangeMe!'),
        database: configService.get<string>('DB_DATABASE', 'app'),
        models: [
          User,
          CarType,
          Car,
          Fine,
          FineHistory,
          Insurance,
          MaintenanceRecord,
          Payment,
          Rental,
          Review,
          PickupPoint,
          City,
          Company,
          CarBrand,
          CarModel,
          FuelType,
          TransmissionType,
          Favorite,
          UserPaymentMethod,
          Expense,
        ],
        autoLoadModels: true,
        synchronize: false,
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: path.join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    AuthModule,
    UsersModule,
    FleetModule,
    RentalModule,
    CompanyModule,
    LocationModule,
    FinanceModule,
    MaintenanceModule,
    FilesModule,
    FavoritesModule,
    StripeModule,
    WebhookModule,
    StatisticsModule,
    ExpenseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
