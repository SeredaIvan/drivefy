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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService, CreatePaymentDto } from './payment.service';
import { PaymentMethodService } from './payment-method.service';
import { CreateIntentDto } from './dto/create-intent.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../decorators/current-user.decorator';

@ApiTags('Finance')
@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly paymentMethodService: PaymentMethodService,
  ) {}

  // --- Authenticated, user-scoped routes (declared before the generic :id routes) ---

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current user payment history' })
  findMy(@CurrentUser() user: AuthUser) {
    return this.paymentService.findMy(user.id);
  }

  @Get('methods')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List the current user saved cards' })
  listMethods(@CurrentUser() user: AuthUser) {
    return this.paymentMethodService.listForUser(user.id);
  }

  @Delete('methods/:pmId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a saved card' })
  removeMethod(@CurrentUser() user: AuthUser, @Param('pmId') pmId: string) {
    return this.paymentMethodService.remove(user.id, pmId);
  }

  @Post('methods/:pmId/default')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set a saved card as default' })
  setDefaultMethod(@CurrentUser() user: AuthUser, @Param('pmId') pmId: string) {
    return this.paymentMethodService.setDefault(user.id, pmId);
  }

  @Post('create-intent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a Stripe payment intent for a rental',
    description:
      'Calculates the price, creates a pending payment and a Stripe PaymentIntent. ' +
      'Returns the client secret used by Stripe Elements on the frontend.',
  })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Client secret and price breakdown.' })
  createIntent(@CurrentUser() user: AuthUser, @Body() dto: CreateIntentDto) {
    return this.paymentService.createIntent(user.id, dto);
  }

  @Get('by-intent/:intentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a payment by its Stripe PaymentIntent id',
    description: 'Used by the success page to poll until the webhook has created the rental.',
  })
  findByIntent(@Param('intentId') intentId: string) {
    return this.paymentService.findByIntent(intentId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The payment has been successfully created.',
  })
  create(@Body() createDto: CreatePaymentDto) {
    return this.paymentService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments' })
  findAll() {
    return this.paymentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a payment by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: Partial<CreatePaymentDto>) {
    return this.paymentService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a payment' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.remove(id);
  }
}
