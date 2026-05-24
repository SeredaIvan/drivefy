export enum UserRole {
  CLIENT = 'Client',
  EMPLOYEE = 'Employee',
  ADMIN = 'Admin',
}

export interface IUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phoneNumber?: string;
}
