import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';

export type UserRole = 'admin' | 'user';

export interface AuthUser {
  role: UserRole;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Проверяет заголовок Authorization: Bearer <token> и определяет роль:
 *  - ADMIN_TOKEN (по умолчанию kitobshop-secret-token) → role: 'admin'
 *  - USER_TOKEN  (по умолчанию kitobshop-user-token)   → role: 'user'
 *
 * Нет заголовка / не Bearer → 401 Unauthorized.
 * Неизвестный токен → 403 Forbidden.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const header: string = req.headers['authorization'] || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Нужен заголовок Authorization: Bearer <token>');
    }

    const adminToken = process.env.ADMIN_TOKEN || 'kitobshop-secret-token';
    const userToken = process.env.USER_TOKEN || 'kitobshop-user-token';

    if (safeEqual(token, adminToken)) {
      req.user = { role: 'admin' } satisfies AuthUser;
      return true;
    }
    if (safeEqual(token, userToken)) {
      req.user = { role: 'user' } satisfies AuthUser;
      return true;
    }
    throw new ForbiddenException('Неверный токен');
  }
}
