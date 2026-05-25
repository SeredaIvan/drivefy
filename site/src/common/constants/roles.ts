/**
 * Centralized User Roles
 */
export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  EMPLOYEE = 'employee',
  CLIENT = 'client',
  GUEST = 'guest', // Virtual role for unauthenticated users
}

/**
 * Role Groups for easier access management
 */
export const ROLES = {
  // Everyone including non-logged in users
  PUBLIC: [UserRole.GUEST, UserRole.CLIENT, UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE],
  
  // Only authenticated users
  AUTH_ONLY: [UserRole.CLIENT, UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE],
  
  // Management and Staff
  STAFF: [UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE],
  
  // Admin and Owner only
  MANAGERS: [UserRole.OWNER, UserRole.ADMIN],
  
  // Owner only
  OWNER_ONLY: [UserRole.OWNER],
} as const;

export type AppRoleGroup = keyof typeof ROLES;
