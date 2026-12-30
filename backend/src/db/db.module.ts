import { Global, Inject, Logger, Module } from '@nestjs/common';
import type { OnApplicationShutdown } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

export const DB = Symbol('DB');
export type Db = NodePgDatabase<typeof schema>;

@Global()
@Module({
  providers: [
    {
      provide: Pool,
      useFactory: () => {
        const pool = new Pool({
          connectionString: process.env.DATABASE_URL,
          // Each serverless instance has its own pool, so keep it small.
          max: 5,
          idleTimeoutMillis: 5_000,
          connectionTimeoutMillis: 10_000,
        });
        // Without a listener, Neon closing an idle connection crashes the app.
        pool.on('error', (err) => new Logger('Database').error(err.message));
        return pool;
      },
    },
    {
      provide: DB,
      inject: [Pool],
      useFactory: (pool: Pool): Db => drizzle(pool, { schema }),
    },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
