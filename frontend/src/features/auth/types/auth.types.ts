export type UserRole = 'USER' | 'ADMIN';

/**
 * Sanitized user profile returned by `/api/auth/register` and `/api/auth/login`.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUserResponse {
  user: User;
}
