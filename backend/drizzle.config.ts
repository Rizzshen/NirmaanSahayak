import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  // Direct, not pooled: migrations need one steady session.
  dbCredentials: { url: process.env.DATABASE_URL_DIRECT! },
});