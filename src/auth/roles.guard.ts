import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthUser, UserRole } from './auth.guard';
import { ROLES_KEY } from './roles.decorator';

/**
 * Проверяет роль пользователя, установленную AuthGuard.
 * Если на обработчике нет @Roles(...) — доступ разрешён любому вошедшему пользователю.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user: AuthUser | undefined = req.user;
    if (!user) {
      throw new UnauthorizedException('Нужен заголовок Authorization: Bearer <token>');
    }
    if (!required.includes(user.role)) {
      throw new ForbiddenException(`Недостаточно прав: требуется роль ${required.join('/')}`);
    }
    return true;
  }
}
