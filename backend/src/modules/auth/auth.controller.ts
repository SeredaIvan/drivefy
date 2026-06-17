import { Controller, Request, Post, UseGuards, Body, Res, Get } from '@nestjs/common';
import * as express from 'express';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { LocalAuthGuard } from './local-auth.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RegisterOwnerWithCompanyDto } from './dto/register-owner-with-company.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  /**
   * Auth cookie options. `secure` must reflect the real transport: a `Secure`
   * cookie is silently dropped by the browser over plain HTTP. Behind a non-TLS
   * reverse proxy set `COOKIE_SECURE=false`; otherwise it defaults to the old
   * NODE_ENV-based behaviour.
   */
  private cookieOptions(): express.CookieOptions {
    const secure =
      process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === 'true'
        : process.env.NODE_ENV === 'production';

    return {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
    };
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ status: 201, description: 'Return JWT access token' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async login(
    @Request() req,
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.login(req.user);
    res.cookie('token', result.access_token, {
      ...this.cookieOptions(),
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    return { user: req.user };
  }

  @Post('register')
  @ApiOperation({ summary: 'User registration' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('register-business')
  @ApiOperation({ summary: 'Register owner and create company' })
  @ApiResponse({ status: 201, description: 'User and company successfully created' })
  async registerBusiness(@Body() dto: RegisterOwnerWithCompanyDto) {
    return this.authService.registerOwnerWithCompany(dto);
  }

  @Post('logout')
  @ApiOperation({ summary: 'User logout' })
  async logout(@Res({ passthrough: true }) res: express.Response) {
    // clearCookie must use matching attributes (path/secure/sameSite) to delete it.
    res.clearCookie('token', this.cookieOptions());
    return { message: 'Success' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Returns current user data' })
  async getMe(@Request() req) {
    // req.user is populated by JwtStrategy from the JWT payload, which does not
    // include mutable fields like avatarUrl. Load fresh data from the DB so the
    // client always gets the current profile (e.g. after an avatar change).
    const user = await this.usersService.findOne(req.user.id);
    if (!user) {
      return req.user;
    }
    const { password, ...result } = user.get({ plain: true });
    return result;
  }
}
