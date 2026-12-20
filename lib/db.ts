import { getConnectionString } from '@netlify/database';
import { PrismaClient } from '@prisma/client';
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const datasourceUrl = process.env.DATABASE_URL || getConnectionString();
export const db = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl });
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
