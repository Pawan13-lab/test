import { PrismaClient } from '@prisma/client';

let prismaInstance: PrismaClient | null = null;
let isDbConnected = false;

export function getPrisma(): PrismaClient {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      errorFormat: 'minimal',
      log: process.env.NODE_ENV === 'development' ? ['warn'] : [],
    });
  }
  return prismaInstance;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const client = getPrisma();
    await client.$queryRaw`SELECT 1`;
    isDbConnected = true;
    return true;
  } catch (err: unknown) {
    isDbConnected = false;
    console.warn('[Database] Could not connect to database at DATABASE_URL:', err);
    console.warn('[Database] Server is operating in offline/demo mode.');
    return false;
  }
}

export function isDatabaseConnected(): boolean {
  return isDbConnected;
}

export const prisma = getPrisma();
