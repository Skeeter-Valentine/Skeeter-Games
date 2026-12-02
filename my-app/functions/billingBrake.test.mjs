import assert from 'node:assert/strict';
import test from 'node:test';
import { BRAKE_DOLLARS, shouldBrake } from './billingBrake.js';

test('brakes only once the month reaches the limit', () => {
  assert.equal(BRAKE_DOLLARS, 30);
  assert.equal(shouldBrake({ costAmount: 8.73, budgetAmount: 1 }), false);
  assert.equal(shouldBrake({ costAmount: 29.99 }), false);
  assert.equal(shouldBrake({ costAmount: 30 }), true);
  assert.equal(shouldBrake({ costAmount: 412.5 }), true);
  assert.equal(shouldBrake({}), false);
  assert.equal(shouldBrake(null), false);
  assert.equal(shouldBrake({ costAmount: 'oops' }), false);
});
