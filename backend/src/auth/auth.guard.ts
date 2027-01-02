import {
  createParamDecorator,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export const SESSION_COOKIE = 'session';

const IS_PUBLIC = 'isPublic';
/** Opens a route to visitors who aren't logged in. Every other route is locked. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

type AuthedRequest = Request & { userId?: string };

/** The logged-in engineer's id. Only use on routes that aren't @Public(). */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<AuthedRequest>().userId,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const token = req.headers.cookie
      ?.split('; ')
      .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
      ?.slice(SESSION_COOKIE.length + 1);
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token ?? '');
      req.userId = sub;
      return true;
    } catch {
      throw new UnauthorizedException('Please log in');
    }
  }
}
