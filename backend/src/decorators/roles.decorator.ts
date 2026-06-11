import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@common/enums';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route to the given roles. Must be used together with
 * `JwtAuthGuard` (to populate `req.user`) and `RolesGuard`.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
