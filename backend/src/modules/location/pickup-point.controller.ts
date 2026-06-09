import { UserRole } from '@common/enums';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  ParseIntPipe,
  UseGuards,
  ForbiddenException,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PickupPointService } from './pickup-point.service';
import { CreatePickupPointDto } from './dto/create-pickup-point.dto';
import { UpdatePickupPointDto } from './dto/update-pickup-point.dto';
import { FindPickupPointsQueryDto } from './dto/find-pickup-points-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

@ApiTags('PickupPoints')
@Controller('pickup-points')
export class PickupPointController {
  constructor(private readonly pickupPointService: PickupPointService) {}

  /** Extracts companyId from JWT payload. Throws 403 if the user has no company. */
  private resolveCompanyId(user: AuthUser): number {
    if (!user.companyId) {
      throw new ForbiddenException('User is not associated with any company');
    }
    return user.companyId;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Create a new pickup point' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The pickup point has been successfully created.',
  })
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreatePickupPointDto) {
    if (user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can create pickup points');
    }
    const companyId = this.resolveCompanyId(user);
    return this.pickupPointService.create(dto, companyId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('company')
  @ApiOperation({ summary: 'Get all pickup points for the company with pagination and filters' })
  async findAllByCompany(@CurrentUser() user: AuthUser, @Query() query: FindPickupPointsQueryDto) {
    const companyId = this.resolveCompanyId(user);
    return this.pickupPointService.findAllByCompany(companyId, query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('company/map')
  @ApiOperation({ summary: 'Get all pickup points for the company for map display' })
  async findAllByCompanyForMap(@CurrentUser() user: AuthUser) {
    const companyId = this.resolveCompanyId(user);
    return this.pickupPointService.findAllForMap(companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a pickup point by id' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pickupPointService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @ApiOperation({ summary: 'Update a pickup point' })
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePickupPointDto,
  ) {
    if (user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can update pickup points');
    }
    const companyId = this.resolveCompanyId(user);
    const point = await this.pickupPointService.findOne(id);
    if (point.companyId !== companyId) {
      throw new ForbiddenException('You do not have access to this pickup point');
    }
    return this.pickupPointService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pickup point' })
  async remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    if (user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can delete pickup points');
    }
    const companyId = this.resolveCompanyId(user);
    const point = await this.pickupPointService.findOne(id);
    if (point.companyId !== companyId) {
      throw new ForbiddenException('You do not have access to this pickup point');
    }
    return this.pickupPointService.remove(id);
  }
}
