import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasPersonalHealthPayload, hasAiSharingConsent } from '../api/_lib/privacy.js';
import handler from '../api/agent.js';

test('personal health records and device signals are recognised', () => {
  assert.equal(hasPersonalHealthPayload({ records: [{ bpm: 72 }] }), true);
  assert.equal(hasPersonalHealthPayload({ data: { water: [] } }), true);
  assert.equal(hasPersonalHealthPayload({ heartRate: 72 }), true);
  assert.equal(hasPersonalHealthPayload({ sessionSteps: 0 }), true);
  assert.equal(hasPersonalHealthPayload({}), false);
  assert.equal(hasPersonalHealthPayload({ records: null, data: null, heartRate: null, sessionSteps: null }), false);
});

test('every AI call requires explicit request opt-in and stored health + AI consent', () => {
  const stored = { healthData: true, aiSharing: true };
  assert.equal(hasAiSharingConsent({ aiSharing: true }, stored), true);
  assert.equal(hasAiSharingConsent({ aiSharing: false }, stored), false);
  assert.equal(hasAiSharingConsent({}, stored), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, { healthData: true, aiSharing: false }), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, { healthData: false, aiSharing: true }), false);
  assert.equal(hasAiSharingConsent({ aiSharing: true }, null), false);
});

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

async function request({ aiSharing = false, stored = false, question = 'How can I sleep better?', records, data, heartRate, sessionSteps } = {}) {
  const originalFetch = globalThis.fetch;
  const saved = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    VITE_FIREBASE_API_KEY: process.env.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_PROJECT_ID: process.env.VITE_FIREBASE_PROJECT_ID,
  };
  delete process.env.OPENAI_API_KEY;
  process.env.VITE_FIREBASE_API_KEY = 'demo-key';
  process.env.VITE_FIREBASE_PROJECT_ID = 'demo-project';
  let firestoreReads = 0;
  globalThis.fetch = async url => {
    if (String(url).includes('accounts:lookup')) {
      return { ok: true, json: async () => ({ users: [{ localId: 'test-user', emailVerified: true }] }) };
    }
    if (String(url).includes('firestore.googleapis.com')) {
      firestoreReads++;
      return stored
        ? { ok: true, json: async () => ({ fields: { aiSharing: { booleanValue: true }, healthData: { booleanValue: true } } }) }
        : { ok: false, json: async () => ({}) };
    }
    throw new Error('Unexpected outbound call in unit test');
  };
  try {
    const req = {
      method: 'POST',
      headers: { authorization: 'Bearer test-token' },
      body: { question, aiSharing, records, data, heartRate, sessionSteps },
    };
    const res = response();
    await handler(req, res);
    return { status: res.statusCode, body: res.body, firestoreReads };
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(saved)) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
}

test('text-only AI request fails closed without optional AI-sharing consent', async () => {
  const r = await request({ aiSharing: false, stored: false });
  assert.equal(r.status, 403);
  assert.match(r.body.error, /AI sharing is off/);
});

test('device-only and report payloads fail closed without consent', async () => {
  for (const payload of [
    { heartRate: 72 },
    { sessionSteps: 0 },
    { data: { water: [] } },
    { records: [{ bpm: 72 }] },
  ]) {
    const r = await request({ ...payload, aiSharing: false, stored: false });
    assert.equal(r.status, 403);
  }
});

test('valid opt-in is checked against stored Firestore consent before provider access', async () => {
  const allowed = await request({ aiSharing: true, stored: true });
  assert.equal(allowed.status, 503); // consent gate passed; no external model key configured
  assert.equal(allowed.firestoreReads, 1);

  const revoked = await request({ aiSharing: true, stored: false });
  assert.equal(revoked.status, 403);
});

test('emergency screening returns guidance before AI-sharing consent or model setup', async () => {
  const r = await request({ question: 'I have severe chest pain', aiSharing: false, stored: false });
  assert.equal(r.status, 200);
  assert.equal(r.body.kind, 'emergency');
  assert.match(r.body.answer, /112/);
  assert.equal(r.firestoreReads, 0);
});
