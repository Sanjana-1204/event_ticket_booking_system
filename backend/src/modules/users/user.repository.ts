import { Prisma, PrismaClient, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateUserData, User, UserWithPassword } from '../auth/auth.interfaces';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class UserRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  /**
   * Creates a standard USER account and returns public user fields without the password hash.
   */
  async create(data: CreateUserData, tx?: Prisma.TransactionClient): Promise<User> {
    const client = tx ?? this.db;

    return client.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: Role.USER,
      },
      select: USER_PUBLIC_SELECT,
    });
  }

  /**
   * Looks up a user by normalized email, including the password hash for authentication.
   */
  async findByEmail(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<UserWithPassword | null> {
    const client = tx ?? this.db;

    return client.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
      select: {
        ...USER_PUBLIC_SELECT,
        password: true,
      },
    });
  }
}
