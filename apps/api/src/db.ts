import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@kizuna/db/schema';

/** Creates a pooled Postgres connection for Supabase (or any Postgres 18 URL). */
export function createDatabase(url: string) {
  const client = postgres(url, { max: 5, prepare: false, idle_timeout: 20 });
  return { client, db: drizzle(client, { schema }) };
}

export type Database = ReturnType<typeof createDatabase>['db'];
