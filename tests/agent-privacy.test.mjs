import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasPersonalHealthPayload, hasAiSharingConsent } from '../api/_lib/privacy.js';

test('personal health records and device signals are recognised', () => {
  assert.equal(hasPersonalHealthPayload({ records: [{ bpm: 72 }] }), true);
  assert.equal(hasPersonalHealthPayload({ data: { water: [] } }), true);
  assert.equal(hasPersonalHealthPayload({ heartRate: 72 }), true);
  assert.equal(hasPersonalHealthPayload({ sessionSteps: 0 }), true);
  assert.equal(hasPersonalHealthPayload({}), false);
  assert.equal(hasPersonalHealthPayload({ records: null, data: null, heartRate: null, sessionSteps: null }), false);
});

test('every AI call requires explicit request opt-in and stored consent', () => {
  const stored = { healthData: true, aiSharing: true };
  assert.equal(hasAiSharingConsent({ aiSharing: true }, stored), true);
  assert.equal(hasAiSharingConsent({ aiSharing: false }, stored), false);
  assert.equal(hasAiSharingConsent({}, stored), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, { healthData: true, aiSharing: false }), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, { healthData: false, aiSharing: true }), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, null), false);
});
