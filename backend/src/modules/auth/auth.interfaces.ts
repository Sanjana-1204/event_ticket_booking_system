import { Role } from '@prisma/client';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface RegisterResult {
  user: User;
  token: string;
}

export interface UserWithPassword extends User {
  password: string;
}

export interface LoginResult {
  user: User;
  token: string;
}
