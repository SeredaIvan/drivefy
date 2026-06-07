import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Favorite } from '../../models/favorite.model';
import { Car } from '../../models/car.model';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectModel(Favorite)
    private readonly favoriteModel: typeof Favorite,
    @InjectModel(Car)
    private readonly carModel: typeof Car,
  ) {}

  async getFavorites(userId: number): Promise<string[]> {
    const favorites = await this.favoriteModel.findAll({
      where: { userId },
      attributes: ['carId'],
    });
    return favorites.map((fav) => fav.carId);
  }

  async toggleFavorite(userId: number, carId: string): Promise<{ isFavorited: boolean }> {
    // Validate car exists
    const car = await this.carModel.findByPk(carId);
    if (!car) {
      throw new NotFoundException('Car not found');
    }

    const existingFavorite = await this.favoriteModel.findOne({
      where: { userId, carId },
    });

    if (existingFavorite) {
      await existingFavorite.destroy();
      return { isFavorited: false };
    } else {
      await this.favoriteModel.create({ userId, carId });
      return { isFavorited: true };
    }
  }

  async syncFavorites(userId: number, localCarIds: string[]): Promise<string[]> {
    // Filter out valid carIds from localCarIds
    let validCarIds: string[] = [];
    if (localCarIds && localCarIds.length > 0) {
      const validCars = await this.carModel.findAll({
        where: { id: localCarIds },
        attributes: ['id'],
      });
      validCarIds = validCars.map((car) => car.id);
    }

    // Get current favorites
    const existingFavorites = await this.favoriteModel.findAll({
      where: { userId },
      attributes: ['carId'],
    });
    const existingCarIds = new Set(existingFavorites.map((fav) => fav.carId));

    // Find new favorites to add
    const newFavoritesToCreate = validCarIds
      .filter((carId) => !existingCarIds.has(carId))
      .map((carId) => ({ userId, carId }));

    if (newFavoritesToCreate.length > 0) {
      await this.favoriteModel.bulkCreate(newFavoritesToCreate);
    }

    // Return merged list
    return Array.from(new Set([...existingCarIds, ...validCarIds]));
  }
}
