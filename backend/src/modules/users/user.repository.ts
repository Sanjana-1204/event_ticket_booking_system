import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateUserData, User } from '../auth/auth.interfaces';

export class UserRepository {
  async create(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: Role.USER,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}

export const userRepository = new UserRepository();
