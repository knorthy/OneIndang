import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDb, as } from './helpers.mjs';

const CUST = '11111111-1111-1111-1111-111111111111';
const CUST2 = '22222222-2222-2222-2222-222222222222';
const OWNER1 = '33333333-3333-3333-3333-333333333333'; // runs restaurant 1
const OWNER2 = '44444444-4444-4444-4444-444444444444'; // runs restaurant 2
const ADMIN = '55555555-5555-5555-5555-555555555555';

async function setup() {
  const db = await makeDb();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${CUST}','a@x.ph'), ('${CUST2}','b@x.ph'), ('${OWNER1}','owner1@x.ph'), ('${OWNER2}','owner2@x.ph'), ('${ADMIN}','admin@x.ph');
    update public.profiles set full_name = 'Ana Cruz', phone = '09171234567' where id = '${CUST}';
    insert into public.restaurants (id, name) values ('1','Jollibee'), ('2','Siglo');
    insert into public.menu_items (restaurant_id, id, category, name, price) values ('1','j1','Best','Chickenjoy',99), ('1','j2','Best','Spaghetti',60), ('2','s1','Coffee','Barako',120);
    insert into public.restaurant_staff values ('${OWNER1}','1'), ('${OWNER2}','2');
    insert into public.staff_users values ('${ADMIN}');`);
  return db;
}
const q = (db, sql, p) => db.query(sql, p).then((r) => r.rows);
const place = (db, rest, id, key) =>
  q(db, 'select public.place_order($1,$2::jsonb,$3,$4,$5,$6) as o', [rest, JSON.stringify([{ id, qty: 1 }]), 'Brgy. Kayquit, Indang', 'Cash', null, key]).then((r) => r[0].o);
const fails = (p, re) => assert.rejects(p, (e) => re.test(e.message));

test('the order carries the customer name and phone so the restaurant can deliver', async () => {
  const db = await setup();
  await as(db, CUST);
  const o = await place(db, '1', 'j1', 'key-restaurant-01');
  assert.equal(o.customer_name, 'Ana Cruz');
  assert.equal(o.customer_phone, '09171234567');
});

test('restaurant staff see only their own restaurant\'s orders; customers see only theirs', async () => {
  const db = await setup();
  await as(db, CUST); const o1 = await place(db, '1', 'j1', 'key-restaurant-02');
  await as(db, CUST2); const o2 = await place(db, '2', 's1', 'key-restaurant-03');
  await as(db, OWNER1);
  assert.deepEqual((await q(db, 'select id from orders')).map((r) => r.id), [o1.id]);
  assert.equal((await q(db, 'select * from order_items')).length, 1);
  await as(db, OWNER2);
  assert.deepEqual((await q(db, 'select id from orders')).map((r) => r.id), [o2.id]);
  await as(db, CUST);
  assert.deepEqual((await q(db, 'select id from orders')).map((r) => r.id), [o1.id]);
  await as(db, ADMIN);
  assert.equal((await q(db, 'select id from orders')).length, 2);
});

test('staff can only change orders of their own restaurant, and only along the allowed path', async () => {
  const db = await setup();
  await as(db, CUST); const o1 = await place(db, '1', 'j1', 'key-restaurant-04');
  await as(db, CUST2); const o2 = await place(db, '2', 's1', 'key-restaurant-05');
  await as(db, OWNER1);
  await fails(q(db, `select public.set_order_status($1,'On the way')`, [o2.id]), /not_found/); // another restaurant's order
  await fails(q(db, `select public.set_order_status($1,'Preparing')`, [o1.id]), /invalid_status/);
  const moved = (await q(db, `select public.set_order_status($1,'On the way') as o`, [o1.id]))[0].o;
  assert.equal(moved.status, 'On the way');
  await fails(q(db, `select public.set_order_status($1,'Preparing')`, [o1.id]), /invalid_status/);
  const done = (await q(db, `select public.set_order_status($1,'Delivered') as o`, [o1.id]))[0].o;
  assert.equal(done.status, 'Delivered');
  await fails(q(db, `select public.set_order_status($1,'Cancelled')`, [o1.id]), /invalid_transition/); // finished orders are final
  await as(db, CUST);
  await fails(q(db, `select public.set_order_status($1,'Delivered')`, [o1.id]), /not_found/); // customers cannot
});

test('a cancellation reason reaches the customer', async () => {
  const db = await setup();
  await as(db, CUST); const o = await place(db, '1', 'j2', 'key-restaurant-06');
  await as(db, OWNER1);
  await q(db, `select public.set_order_status($1,'Cancelled','Sold out of spaghetti, sorry!')`, [o.id]);
  await as(db, CUST);
  const [row] = await q(db, 'select status, status_note from orders');
  assert.equal(row.status, 'Cancelled');
  assert.equal(row.status_note, 'Sold out of spaghetti, sorry!');
});

test('staff manage prices, sold-out items and opening hours for their restaurant only', async () => {
  const db = await setup();
  await as(db, OWNER1);
  await q(db, `select public.update_menu_item('1','j1',120,null)`);
  await q(db, `select public.update_menu_item('1','j2',null,false)`);
  await fails(q(db, `select public.update_menu_item('2','s1',1,null)`), /not_found/);
  await fails(q(db, `select public.update_menu_item('1','j1',-5,null)`), /invalid_price/);
  await fails(q(db, `select public.set_restaurant_open('2', false)`), /not_found/);
  assert.deepEqual((await q(db, 'select id from public.my_restaurants()')).map((r) => r.id), ['1']);

  await as(db, CUST);
  const o = await place(db, '1', 'j1', 'key-restaurant-07');
  assert.equal(Number(o.order_items[0].item_price), 120); // new price applies
  await fails(place(db, '1', 'j2', 'key-restaurant-08'), /invalid_items/); // sold out
  await fails(q(db, `select public.update_menu_item('1','j1',1,null)`), /not_found/); // customers cannot
  assert.equal((await q(db, 'select * from public.my_restaurants()')).length, 0);

  await as(db, OWNER1);
  await q(db, `select public.set_restaurant_open('1', false)`);
  await as(db, CUST);
  await fails(place(db, '1', 'j1', 'key-restaurant-09'), /restaurant_unavailable/);
});

test('past orders keep the price charged when the menu price changes later', async () => {
  const db = await setup();
  await as(db, CUST); const o = await place(db, '1', 'j1', 'key-restaurant-10');
  await as(db, OWNER1);
  await q(db, `select public.update_menu_item('1','j1',500,null)`);
  await as(db, CUST);
  const [{ item_price }] = await q(db, 'select item_price from order_items');
  assert.equal(Number(item_price), 99);
  assert.equal(Number(o.total_amount), 99 + 59 + 5);
});

test('only LGU admins can add or remove restaurant staff', async () => {
  const db = await setup();
  await as(db, OWNER1);
  await fails(q(db, `select public.add_restaurant_staff('a@x.ph','1')`), /not_allowed/);
  await as(db, ADMIN);
  await q(db, `select public.add_restaurant_staff('A@X.PH','2')`); // case-insensitive
  await fails(q(db, `select public.add_restaurant_staff('nobody@x.ph','2')`), /user_not_found/);
  await as(db, CUST);
  assert.deepEqual((await q(db, 'select id from public.my_restaurants()')).map((r) => r.id), ['2']);
  await as(db, ADMIN);
  await q(db, `select public.remove_restaurant_staff('a@x.ph','2')`);
  await as(db, CUST);
  assert.equal((await q(db, 'select * from public.my_restaurants()')).length, 0);
});

test('anonymous visitors cannot reach any staff function', async () => {
  const db = await setup();
  await as(db, null, 'anon');
  for (const sql of [`select public.my_restaurants()`, `select public.set_restaurant_open('1', false)`, `select public.update_menu_item('1','j1',1,null)`, `select public.add_restaurant_staff('a@x.ph','1')`]) {
    await fails(q(db, sql), /permission denied/);
  }
});
