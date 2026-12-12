// Creates confirmed test accounts for the load test. STAGING ONLY.
//   SUPABASE_URL=... SERVICE_KEY=... PASSWORD=... node loadtest/create-users.mjs 200
const { SUPABASE_URL, SERVICE_KEY, PASSWORD, USER_PREFIX = 'loadtest' } = process.env;
const count = Number(process.argv[2] ?? 100);
if (!SUPABASE_URL || !SERVICE_KEY || !PASSWORD) throw new Error('Set SUPABASE_URL, SERVICE_KEY and PASSWORD');
if (/prod/i.test(SUPABASE_URL)) throw new Error('Refusing to run against a URL that looks like production');

let created = 0;
for (let i = 1; i <= count; i++) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `${USER_PREFIX}${i}@example.com`, password: PASSWORD, email_confirm: true }),
  });
  if (res.ok) created++;
  else if (res.status !== 422) console.error(i, res.status, await res.text()); // 422 = already exists
}
console.log(`created ${created} of ${count}`);
