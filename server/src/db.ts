import { PrismaClient } from '@prisma/client';

let prismaInstance: PrismaClient | null = null;
let isDbConnected = false;

export function getPrisma(): PrismaClient {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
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
    console.warn('[Database] PostgreSQL is not reachable at DATABASE_URL.');
    console.warn('[Database] Run "docker compose up -d" to start PostgreSQL, or check server/.env');
    return false;
  }
}

export function isDatabaseConnected(): boolean {
  return isDbConnected;
}

export const prisma = getPrisma();
