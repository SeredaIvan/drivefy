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
  Request,
  ForbiddenException,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PickupPointService } from './pickup-point.service';
import { CreatePickupPointDto } from './dto/create-pickup-point.dto';
import { UpdatePickupPointDto } from './dto/update-pickup-point.dto';
import { FindPickupPointsQueryDto } from './dto/find-pickup-points-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserRole } from '../../enums/user-role.enum';
import { UsersService } from '../users/users.service';

@ApiTags('PickupPoints')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pickup-points')
export class PickupPointController {
  constructor(
    private readonly pickupPointService: PickupPointService,
    private readonly usersService: UsersService,
  ) {}

  private async getCompanyId(req: any): Promise<number> {
    let companyId = req.user.companyId;
    if (!companyId) {
      const user = await this.usersService.findOne(req.user.id);
      companyId = user?.companyId;
    }
    if (!companyId) {
      throw new ForbiddenException('User is not associated with any company');
    }
    return companyId;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new pickup point' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The pickup point has been successfully created.',
  })
  async create(@Request() req, @Body() dto: CreatePickupPointDto) {
    if (req.user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can create pickup points');
    }
    const companyId = await this.getCompanyId(req);
    return this.pickupPointService.create(dto, companyId);
  }

  @Get('company')
  @ApiOperation({ summary: 'Get all pickup points for the company with pagination and filters' })
  async findAllByCompany(@Request() req, @Query() query: FindPickupPointsQueryDto) {
    // Both OWNER and ADMIN (Staff) can view
    const companyId = await this.getCompanyId(req);
    return this.pickupPointService.findAllByCompany(companyId, query);
  }

  @Get('company/map')
  @ApiOperation({ summary: 'Get all pickup points for the company for map display' })
  async findAllByCompanyForMap(@Request() req) {
    const companyId = await this.getCompanyId(req);
    return this.pickupPointService.findAllForMap(companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a pickup point by id' })
  async findOne(@Request() req, @Param('id', ParseIntPipe) id: number) {
    const companyId = await this.getCompanyId(req);
    const point = await this.pickupPointService.findOne(id);
    
    if (point.companyId !== companyId) {
      throw new ForbiddenException('You do not have access to this pickup point');
    }
    
    return point;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a pickup point' })
  async update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePickupPointDto,
  ) {
    if (req.user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can update pickup points');
    }
    
    const companyId = await this.getCompanyId(req);
    const point = await this.pickupPointService.findOne(id);

    if (point.companyId !== companyId) {
      throw new ForbiddenException('You do not have access to this pickup point');
    }

    return this.pickupPointService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pickup point' })
  async remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    if (req.user.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can delete pickup points');
    }

    const companyId = await this.getCompanyId(req);
    const point = await this.pickupPointService.findOne(id);

    if (point.companyId !== companyId) {
      throw new ForbiddenException('You do not have access to this pickup point');
    }

    return this.pickupPointService.remove(id);
  }
}
