import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import fs from 'node:fs';

const db = new PGlite({ extensions: { pg_trgm } });
const A = '11111111-1111-1111-1111-111111111111', B = '22222222-2222-2222-2222-222222222222', STAFF = '33333333-3333-3333-3333-333333333333';
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create publication supabase_realtime;
  grant usage on schema public, auth to anon, authenticated;
  insert into auth.users (id) values ('${A}'), ('${B}'), ('${STAFF}');
`);
for (const f of fs.readdirSync(new URL('../migrations/', import.meta.url)).sort()) await db.exec(fs.readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8'));
await db.exec(`
  insert into restaurants (id, name, delivery_fee, service_fee) values ('1','Jollibee Indang',59,5), ('2','Siglo',40,5);
  insert into menu_items (restaurant_id,id,category,name,price) values ('1','j1','Best','Chickenjoy',99), ('1','j2','Best','Spaghetti',60), ('2','s1','Coffee','Barako',120);
  insert into staff_users values ('${STAFF}');
`);

let pass = 0, fail = 0;
const as = async (uid, role = 'authenticated') => {
  await db.exec(`reset role; set role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
};
const q = async (sql, params) => (await db.query(sql, params)).rows;
const expectErr = async (name, fn, re) => {
  try { await fn(); console.log('FAIL (no error)', name); fail++; }
  catch (e) { if (re.test(e.message)) { pass++; console.log('ok  ', name, '->', e.message.slice(0, 60)); } else { console.log('FAIL', name, e.message); fail++; } }
};
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('ok  ', name); } else { fail++; console.log('FAIL', name, extra); } };
const place = (items, key, rest = '1', pay = 'Cash', addr = 'Brgy. Kayquit, Indang') =>
  q('select public.place_order($1,$2::jsonb,$3,$4,$5,$6) as o', [rest, JSON.stringify(items), addr, pay, null, key]);

await as(A);
const r1 = (await place([{ id: 'j1', qty: 2 }, { id: 'j2', qty: 1 }], 'key-aaaaaaaa-1'))[0].o;
ok('total computed on server (2*99+60+59+5=322)', Number(r1.total_amount) === 322, JSON.stringify(r1));
ok('items snapshot', r1.order_items.length === 2);
const r1b = (await place([{ id: 'j1', qty: 9 }], 'key-aaaaaaaa-1'))[0].o;
ok('same idempotency key returns first order', r1b.id === r1.id);
ok('only one order stored', (await q('select count(*)::int c from orders'))[0].c === 1);

await expectErr('unknown item', () => place([{ id: 'zzz', qty: 1 }], 'key-aaaaaaaa-2'), /invalid_items/);
await expectErr('item from another restaurant', () => place([{ id: 's1', qty: 1 }], 'key-aaaaaaaa-3'), /invalid_items/);
await expectErr('qty 0', () => place([{ id: 'j1', qty: 0 }], 'key-aaaaaaaa-4'), /invalid_items/);
await expectErr('qty 100', () => place([{ id: 'j1', qty: 100 }], 'key-aaaaaaaa-5'), /invalid_items/);
await expectErr('negative qty', () => place([{ id: 'j1', qty: -1 }], 'key-aaaaaaaa-6'), /invalid_items/);
await expectErr('qty as string', () => place([{ id: 'j1', qty: '2' }], 'key-aaaaaaaa-7'), /invalid_items/);
await expectErr('empty cart', () => place([], 'key-aaaaaaaa-8'), /invalid_items/);
await expectErr('card payment', () => place([{ id: 'j1', qty: 1 }], 'key-aaaaaaaa-9', '1', 'Card'), /payment_unavailable/);
await expectErr('closed/unknown restaurant', () => place([{ id: 'j1', qty: 1 }], 'key-aaaaaaaa-10', '99'), /restaurant_unavailable/);
await expectErr('short key', () => place([{ id: 'j1', qty: 1 }], 'k'), /invalid_request/);

await expectErr('direct insert blocked', () => q(`insert into orders (user_id, restaurant_id, restaurant_name, subtotal, delivery_fee, service_fee, total_amount, delivery_address, payment_method, idempotency_key) values ('${A}','1','x',0,0,0,0,'abc','Cash','hackhackhack')`), /permission denied/);
await expectErr('direct update blocked', () => q(`update orders set total_amount = 0`), /permission denied/);
await expectErr('direct delete blocked', () => q(`delete from orders`), /permission denied/);
await q(`update menu_items set price = 0`); await q(`update restaurants set delivery_fee = 0`);
await as(null,'anon'); await db.exec('reset role');
ok('non-staff price edit changes nothing', (await q(`select count(*)::int c from menu_items where price = 0`))[0].c === 0);
ok('non-staff fee edit changes nothing', (await q(`select count(*)::int c from restaurants where delivery_fee = 0`))[0].c === 0);
await as(A);

await as(B);
ok('other user sees no orders', (await q('select * from orders')).length === 0);
ok('other user sees no items', (await q('select * from order_items')).length === 0);
await expectErr('other user cannot cancel', () => q('select public.cancel_order($1)', [r1.id]), /cannot_cancel/);
await expectErr('non-staff cannot set status', () => q(`select public.set_order_status($1,'Delivered')`, [r1.id]), /not_found/);
ok('menu readable', (await q('select * from menu_items')).length === 3);

await as(null, 'anon');
await expectErr('anon cannot place order', () => place([{ id: 'j1', qty: 1 }], 'key-anon-0001'), /permission denied/);
await expectErr('anon cannot read orders', () => q('select * from orders'), /permission denied/);
ok('anon can read menu', (await q('select * from menu_items')).length === 3);
await expectErr('anon cannot call delete account', () => q('select public.delete_my_account()'), /permission denied/);

await as(null, 'anon');
const pop = await q(`select * from public.get_popular_items('1')`);
ok('popular items: anon sees counts, no user data', pop.length === 2 && pop[0].menu_item_id === 'j1' && Number(pop[0].orders) === 2 && !('user_id' in pop[0]), JSON.stringify(pop));
await as(STAFF);
ok('staff sees all orders', (await q('select * from orders')).length === 1);
const moved = (await q(`select public.set_order_status($1,'On the way') as o`, [r1.id]))[0].o;
ok('staff can move order', moved.status === 'On the way');
await expectErr('bad status', () => q(`select public.set_order_status($1,'Hacked')`, [r1.id]), /invalid_status/);

await as(A);
await expectErr('cannot cancel after kitchen started', () => q('select public.cancel_order($1)', [r1.id]), /cannot_cancel/);
const r2 = (await place([{ id: 'j2', qty: 1 }], 'key-aaaaaaaa-20'))[0].o;
const c = (await q('select public.cancel_order($1) as o', [r2.id]))[0].o;
ok('owner can cancel while Preparing', c.status === 'Cancelled');
for (let i = 0; i < 8; i++) await place([{ id: 'j2', qty: 1 }], `key-aaaaaaaa-3${i}`);
await expectErr('order spam limit (10/hour)', () => place([{ id: 'j2', qty: 1 }], 'key-aaaaaaaa-99'), /too_many_orders/);

await as(B);
await q('select public.delete_my_account()');
await db.exec('reset role');
ok('account deleted', (await q(`select 1 from auth.users where id='${B}'`)).length === 0);
ok('profile removed with it', (await q(`select 1 from profiles where id='${B}'`)).length === 0);
await db.exec(`insert into auth.users (id) values ('44444444-4444-4444-4444-444444444444')`);
ok('new signup creates profile (trigger)', (await q(`select 1 from profiles where id='44444444-4444-4444-4444-444444444444'`)).length === 1);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
