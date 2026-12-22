import { SetMetadata } from '@nestjs/common';
import { UserRole } from './auth.guard';

export const ROLES_KEY = 'roles';

/** Ограничивает доступ к обработчику указанными ролями (например, @Roles('admin')). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
