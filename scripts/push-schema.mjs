import { spawnSync } from 'node:child_process';
import { getConnectionString } from '@netlify/database';

const databaseUrl = process.env.DATABASE_URL || getConnectionString();
if (!databaseUrl) throw new Error('No database connection. Configure DATABASE_URL or provision Netlify Database.');
const result = spawnSync('npx', ['prisma', 'db', 'push', '--schema', 'prisma/schema.prisma'], {
  env: { ...process.env, DATABASE_URL: databaseUrl },
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
