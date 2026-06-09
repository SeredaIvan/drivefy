import { IEmployee } from "@common";
import { UserRole } from "@common";

export class EmployeeService {
  /**
   * Maps user role to a localized label and color
   */
  static getRoleDisplay(role: string): { label: string; color: string } {
    switch (role?.toLowerCase()) {
      case UserRole.OWNER:
        return { label: 'Власник', color: 'red' };
      case UserRole.ADMIN:
        return { label: 'Адміністратор', color: 'purple' };
      case UserRole.EMPLOYEE:
        return { label: 'Менеджер', color: 'blue' };
      default:
        return { label: role || 'Клієнт', color: 'default' };
    }
  }

  /**
   * Formats employee data for form initial values
   */
  static formatEmployeeForForm(employee: IEmployee): any {
    return {
      name: employee.name,
      surname: employee.surname,
      email: employee.email,
      phone: employee.phone,
      pickupPointId: employee.salonId,
      role: employee.role,
    };
  }

  /**
   * Checks if an employee can be managed (e.g. owners cannot delete other owners)
   */
  static canManage(currentUserRole: string, targetRole: string): boolean {
    if (currentUserRole === UserRole.OWNER) return true;
    if (currentUserRole === UserRole.ADMIN && targetRole === UserRole.EMPLOYEE) return true;
    return false;
  }
}
