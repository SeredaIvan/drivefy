import { Body, Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user favorites' })
  @ApiResponse({ status: 200, description: 'List of favorited car IDs.', type: [String] })
  async getFavorites(@Request() req): Promise<string[]> {
    return this.favoritesService.getFavorites(req.user.id);
  }

  @Post('toggle')
  @ApiOperation({ summary: 'Toggle favorite status of a car' })
  @ApiResponse({ status: 200, description: 'Favorite status toggled.' })
  async toggleFavorite(
    @Request() req,
    @Body('carId') carId: string,
  ): Promise<{ isFavorited: boolean }> {
    return this.favoritesService.toggleFavorite(req.user.id, carId);
  }

  @Post('sync')
  @ApiOperation({ summary: 'Sync local favorites with server' })
  @ApiResponse({ status: 200, description: 'Favorites synced.', type: [String] })
  async syncFavorites(
    @Request() req,
    @Body('localCarIds') localCarIds: string[],
  ): Promise<string[]> {
    return this.favoritesService.syncFavorites(req.user.id, localCarIds || []);
  }
}
