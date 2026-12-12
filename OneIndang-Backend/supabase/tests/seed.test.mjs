import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';

const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const U = '11111111-1111-1111-1111-111111111111';

test('seed loads, is re-runnable, and the app basket (incl. add-ons) prices on the server', async () => {
  const db = new PGlite({ extensions: { pg_trgm } });
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create publication supabase_realtime;
    grant usage on schema public, auth to anon, authenticated;
    insert into auth.users (id) values ('${U}');`);
  for (const f of fs.readdirSync(new URL('../migrations/', import.meta.url)).sort()) await db.exec(read(`../migrations/${f}`));
  await db.exec(read('../seed.sql'));
  await db.exec(read('../seed.sql')); // second run changes nothing

  const [{ n }] = (await db.query('select count(*)::int n from menu_items')).rows;
  assert.ok(n > 30, `menu rows: ${n}`);

  const [{ price: j1 }] = (await db.query(`select price from menu_items where restaurant_id='1' and id='j1'`)).rows;
  await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${U}',false);`);
  const { rows } = await db.query(
    `select public.place_order('1', $1::jsonb, 'Brgy. Kayquit', 'Cash', null, 'seed-test-key-1') as o`,
    [JSON.stringify([{ id: 'j1', qty: 1 }, { id: 'u1', qty: 2 }])]
  );
  assert.equal(Number(rows[0].o.total_amount), Number(j1) + 45 * 2 + 59 + 5);
});
