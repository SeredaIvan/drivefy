import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { User } from './models/user.model';
import { Client } from './models/client.model';
import { Employee } from './models/employee.model';
import { CarType } from './models/car-type.model';
import { Car } from './models/car.model';
import { Fine } from './models/fine.model';
import { Insurance } from './models/insurance.model';
import { MaintenanceRecord } from './models/maintenance-record.model';
import { Payment } from './models/payment.model';
import { Rent } from './models/rent.model';
import { Review } from './models/review.model';
import { PickupPoint } from './models/pickup-point.model';
import { CarsModule } from './modules/cars/cars.module';
import { RentsModule } from './modules/rents/rents.module';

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
          Client,
          Employee,
          CarType,
          Car,
          Fine,
          Insurance,
          MaintenanceRecord,
          Payment,
          Rent,
          Review,
          PickupPoint,
        ],
        autoLoadModels: true,
        synchronize: false,
      }),
    }),
    AuthModule,
    UsersModule,
    CarsModule,
    RentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
