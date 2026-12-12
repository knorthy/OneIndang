import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';

const dir = new URL('../migrations/', import.meta.url);
export const migrations = () => fs.readdirSync(dir).sort().map((f) => fs.readFileSync(new URL(f, dir), 'utf8'));

/** A throwaway Postgres with Supabase's roles and auth stubs, every migration applied. */
export async function makeDb() {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create publication supabase_realtime;
    grant usage on schema public, auth to anon, authenticated;`);
  for (const sql of migrations()) await db.exec(sql);
  return db;
}

export const as = (db, uid, role = 'authenticated') =>
  db.exec(`reset role; set role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
