import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Establishes a connection to the PostgreSQL database via Prisma.
 */
export async function connectDatabase(): Promise<void> {
  await prisma.$connect();
  console.log('Database connected successfully');
}

/**
 * Gracefully closes the Prisma PostgreSQL connection.
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
