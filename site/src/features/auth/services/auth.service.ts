import { UserRole } from '@/common/constants/roles';
import { IUser } from '@/common/types/users';

export class AuthService {
  /**
   * Persists the authentication token to local storage
   */
  static setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  /**
   * Retrieves the authentication token from local storage
   */
  static getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  /**
   * Clears the authentication token from local storage
   */
  static clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  /**
   * Checks if a user has a specific role
   */
  static hasRole(user: IUser | null, role: UserRole): boolean {
    if (!user) return false;
    return user.role === role;
  }

  /**
   * Formats user's full name
   */
  static formatFullName(user: IUser): string {
    return `${user.name} ${user.surname}`;
  }

  /**
   * Gets user's initials
   */
  static getInitials(user: IUser): string {
    const firstInitial = user.name ? user.name.charAt(0) : '';
    const lastInitial = user.surname ? user.surname.charAt(0) : '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }
}
