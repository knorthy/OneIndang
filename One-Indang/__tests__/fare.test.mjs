import test from 'node:test';
import assert from 'node:assert/strict';
import { fareForDistance as fare } from '../services/fare.js';

test('bus: flat fare up to the flat-rate distance, rate table beyond it', () => {
  assert.equal(fare('Bus', 'Regular', 2, false, 10), 20);
  assert.equal(fare('Bus', 'Regular', 2, false, 53), 120); // Indang to PITX reference fare
  assert.equal(fare('Bus', 'Regular', 2, true, 53), 96); // 20% discount
});

test('jeep: base fare then per km, with discount', () => {
  assert.equal(fare('Jeep', 'Regular', 2, false, 4), 13);
  assert.equal(fare('Jeep', 'Regular', 2, false, 8), 21); // 13 + 4 * 1.80 = 20.2, rounded up
  assert.equal(fare('Jeep', 'Regular', 2, true, 8), 17); // 16.16, rounded up
});

test('tricycle regular: flat per passenger, passengers clamped to 2..6', () => {
  assert.equal(fare('Tricycle', 'Regular', 3, false, 1), 60);
  assert.equal(fare('Tricycle', 'Regular', 10, false, 1), 120);
  assert.equal(fare('Tricycle', 'Regular', 'abc', false, 1), 40);
});

test('tricycle special: base within 3 km, then per km rounded to the nearest 5', () => {
  assert.equal(fare('Tricycle', 'Special', 2, false, 3), 30);
  assert.equal(fare('Tricycle', 'Special', 2, false, 5), 40);
});

test('personal car is free, unknown transport is rejected', () => {
  assert.equal(fare('Personal Car', 'Regular', 2, false, 20), 0);
  assert.throws(() => fare('Helicopter', 'Regular', 2, false, 5), /Unknown transport/);
});

test('uses the rates it is given (content can change fares without a release)', () => {
  const rates = { TRICYCLE: { REGULAR_FLAT: 25, SPECIAL_BASE: 30, SPECIAL_PER_KM: 5, BASE_KM: 3 }, JEEP: { BASE_FARE: 15, BASE_KM: 4, PER_KM: 2 }, BUS: { FLAT_RATE_DISTANCE: 15, FLAT_RATE_PRICE: 20, TARGET_DISTANCE: 53, TARGET_PRICE: 120 } };
  assert.equal(fare('Tricycle', 'Regular', 2, false, 1, rates), 50);
  assert.equal(fare('Jeep', 'Regular', 2, false, 4, rates), 15);
});
