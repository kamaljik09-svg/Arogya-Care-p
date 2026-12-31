import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasPersonalHealthPayload } from '../api/_lib/privacy.js';

test('health records and device summaries require stored AI sharing consent', () => {
  assert.equal(hasPersonalHealthPayload({ records: [{ bpm: 72 }] }), true);
  assert.equal(hasPersonalHealthPayload({ data: { water: [] } }), true);
  assert.equal(hasPersonalHealthPayload({ heartRate: 72 }), true);
  assert.equal(hasPersonalHealthPayload({ sessionSteps: 0 }), true);
});

test('ordinary text-only AI questions do not require record-sharing consent', () => {
  assert.equal(hasPersonalHealthPayload({}), false);
  assert.equal(hasPersonalHealthPayload({ records: null, data: null, heartRate: null, sessionSteps: null }), false);
});
