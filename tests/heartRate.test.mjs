// Node 22.6+: node --experimental-strip-types --test tests/heartRate.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHeartRate } from '../src/data/heartRate.ts';

const view = (...bytes) => new DataView(Uint8Array.from(bytes).buffer);

test('8-bit and 16-bit values', () => {
  assert.deepEqual(parseHeartRate(view(0x00, 72)), { bpm: 72, contact: true });
  assert.deepEqual(parseHeartRate(view(0x01, 200, 0)), { bpm: 200, contact: true });
});
test('skin contact flags', () => {
  assert.equal(parseHeartRate(view(0x06, 70)).contact, true);
  assert.equal(parseHeartRate(view(0x04, 70)).contact, false);
});
test('rejects bad packets and impossible values', () => {
  for (const v of [view(), view(0), view(0x01, 80), view(0x00, 0), view(0x00, 29), view(0x01, 0x2c, 0x01)]) assert.equal(parseHeartRate(v), null);
});
