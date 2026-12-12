import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The published content files must match what the app expects, or the app silently ignores them.
const read = (name) => JSON.parse(fs.readFileSync(new URL(`../../OneIndang-Backend/content/${name}.json`, import.meta.url), 'utf8'));

test('hotlines have a label and a dialable number', { skip: !fs.existsSync(new URL('../../OneIndang-Backend/content/hotlines.json', import.meta.url)) }, () => {
  for (const h of read('hotlines')) {
    assert.ok(h.label && h.number, JSON.stringify(h));
    assert.match(h.rawNumber, /^[0-9+]{7,15}$/, `rawNumber for ${h.label}`);
  }
});

test('fares have every rate the calculator reads', { skip: !fs.existsSync(new URL('../../OneIndang-Backend/content/fares.json', import.meta.url)) }, () => {
  const f = read('fares');
  for (const k of ['REGULAR_FLAT', 'SPECIAL_BASE', 'SPECIAL_PER_KM', 'BASE_KM']) assert.equal(typeof f.TRICYCLE[k], 'number', k);
  for (const k of ['BASE_FARE', 'BASE_KM', 'PER_KM']) assert.equal(typeof f.JEEP[k], 'number', k);
  for (const k of ['FLAT_RATE_DISTANCE', 'FLAT_RATE_PRICE', 'TARGET_DISTANCE', 'TARGET_PRICE']) assert.equal(typeof f.BUS[k], 'number', k);
});

test('services document has the four lists the screens read', { skip: !fs.existsSync(new URL('../../OneIndang-Backend/content/services.json', import.meta.url)) }, () => {
  const s = read('services');
  for (const k of ['popular', 'eServices', 'featured', 'guides']) assert.ok(Array.isArray(s[k]) && s[k].length > 0, k);
});
