import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { CookieOptions, Response } from 'express';
import { Public, SESSION_COOKIE, UserId } from './auth.guard.js';
import { loginSchema, signupSchema } from './auth.schemas.js';
import type { LoginInput, SignupInput } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

const SESSION_SECONDS = 7 * 24 * 60 * 60;

const cookieOptions = (): CookieOptions => ({
  httpOnly: true, // page scripts can't read it
  sameSite: 'lax', // other sites can't send it with their own POST requests
  secure: process.env.NODE_ENV === 'production', // HTTPS only; localhost is HTTP
  path: '/api',
});

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly jwt: JwtService,
  ) {}

  @Public()
  @Post('signup')
  async signup(
    @Body({ schema: signupSchema }) body: SignupInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.signup(body);
    await this.startSession(res, user.id);
    return user;
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.login(body);
    await this.startSession(res, user.id);
    return user;
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, cookieOptions());
  }

  @Get('me')
  me(@UserId() userId: string) {
    return this.auth.getUser(userId);
  }

  private async startSession(res: Response, userId: string) {
    const token = await this.jwt.signAsync(
      { sub: userId },
      { expiresIn: SESSION_SECONDS },
    );
    res.cookie(SESSION_COOKIE, token, {
      ...cookieOptions(),
      maxAge: SESSION_SECONDS * 1000,
    });
  }
}
