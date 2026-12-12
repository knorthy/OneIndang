// Load test: sign in, browse the menu, place an order, read the orders list.
//   k6 run -e SUPABASE_URL=... -e ANON_KEY=... -e USER_PREFIX=loadtest -e USER_COUNT=200 -e PASSWORD=... loadtest/orders.k6.js
// Create the accounts first with: node loadtest/create-users.mjs   (staging project only, never production)
// The database limits each user to 10 orders an hour, so use many users (USER_COUNT) and keep ORDER_EVERY high.
import http from 'k6/http';
import { check, sleep } from 'k6';

const { SUPABASE_URL, ANON_KEY, USER_PREFIX = 'loadtest', USER_COUNT = '100', PASSWORD, ORDER_EVERY = '5' } = __ENV;

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '3m', target: 200 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
    'http_req_duration{name:place_order}': ['p(95)<1500'],
  },
};

const headers = (token) => ({ apikey: ANON_KEY, Authorization: `Bearer ${token ?? ANON_KEY}`, 'Content-Type': 'application/json' });

export function setup() {
  if (!SUPABASE_URL || !ANON_KEY || !PASSWORD) throw new Error('Set SUPABASE_URL, ANON_KEY and PASSWORD');
}

export default function () {
  const n = ((__VU - 1) % Number(USER_COUNT)) + 1;
  const login = http.post(
    `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email: `${USER_PREFIX}${n}@example.com`, password: PASSWORD }),
    { headers: headers(), tags: { name: 'login' } }
  );
  if (!check(login, { 'signed in': (r) => r.status === 200 })) return;
  const token = login.json('access_token');

  for (let i = 1; i <= 10; i++) {
    const menu = http.get(`${SUPABASE_URL}/rest/v1/menu_items?restaurant_id=eq.1&select=id,name,price`, { headers: headers(token), tags: { name: 'menu' } });
    check(menu, { 'menu ok': (r) => r.status === 200 });

    if (i % Number(ORDER_EVERY) === 0) {
      const order = http.post(
        `${SUPABASE_URL}/rest/v1/rpc/place_order`,
        JSON.stringify({
          p_restaurant_id: '1',
          p_items: [{ id: 'j1', qty: 1 }],
          p_address: 'Load test, Indang',
          p_payment: 'Cash',
          p_note: null,
          p_idempotency_key: `k6-${__VU}-${__ITER}-${i}-${Date.now()}`,
        }),
        { headers: headers(token), tags: { name: 'place_order' } }
      );
      check(order, { 'order placed (or rate-limited by design)': (r) => r.status === 200 || r.status === 400 });
    }

    const mine = http.get(`${SUPABASE_URL}/rest/v1/orders?select=*,order_items(*)&order=order_date.desc&limit=50`, { headers: headers(token), tags: { name: 'my_orders' } });
    check(mine, { 'orders ok': (r) => r.status === 200 });
    sleep(1 + Math.random() * 2);
  }
}
