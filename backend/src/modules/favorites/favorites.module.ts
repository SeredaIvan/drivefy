import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';
import { Favorite } from '../../models/favorite.model';
import { Car } from '../../models/car.model';
import { User } from '../../models/user.model';

@Module({
  imports: [SequelizeModule.forFeature([Favorite, Car, User])],
  controllers: [FavoritesController],
  providers: [FavoritesService],
  exports: [FavoritesService],
})
export class FavoritesModule {}
