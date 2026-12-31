import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-aarogya', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') } }); });
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const me = (claims = { email_verified: true }) => env.authenticatedContext('alice', claims).firestore();
const consentDoc = () => ({ version: 1, healthData: true, aiSharing: false, adult: true, acceptedAt: serverTimestamp(), createdAt: serverTimestamp() });
const consent = db => setDoc(doc(db, 'users/alice/consents/current'), consentDoc());
const at = Timestamp.fromDate(new Date('2026-01-01T10:00:00Z'));
const heart = (x = {}) => ({ bpm: 72, measuredAt: at, source: 'bluetooth', createdAt: at, ...x });
const steps = (x = {}) => ({ count: 500, date: '2026-01-01', source: 'healthConnect', startAt: at, endAt: at, createdAt: at, ...x });
const sleep = (x = {}) => ({ minutes: 420, date: '2026-01-01', source: 'healthConnect', startAt: at, endAt: at, createdAt: at, ...x });

test('only the verified owner can read or write', async () => {
  const path = 'users/alice/water/a';
  const value = { glasses: 1, createdAt: serverTimestamp() };
  await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), path), value));
  await assertFails(setDoc(doc(env.authenticatedContext('bob', { email_verified: true }).firestore(), path), value));
  await assertFails(setDoc(doc(me({ email_verified: false }), path), value));
  await assertSucceeds(setDoc(doc(me({ phone_number: '+919876543210' }), path), value));
  await assertFails(getDoc(doc(env.authenticatedContext('bob', { email_verified: true }).firestore(), path)));
});

test('unknown, nested and top-level collections are denied', async () => {
  const db = me();
  for (const path of ['users/alice/anything/a', 'users/alice/water/a/more/b', 'public/a']) await assertFails(setDoc(doc(db, path), { createdAt: serverTimestamp() }));
});

test('wearable data needs consent, and stops when consent is withdrawn', async () => {
  const db = me();
  const col = collection(db, 'users/alice/heartRate');
  await assertFails(addDoc(col, heart()));
  await assertSucceeds(consent(db));
  await assertSucceeds(addDoc(col, heart()));
  await deleteDoc(doc(db, 'users/alice/consents/current'));
  await assertFails(addDoc(col, heart()));
});

test('consent cannot be weakened or backdated', async () => {
  const ref = doc(me(), 'users/alice/consents/current');
  await assertFails(setDoc(ref, { ...consentDoc(), adult: false }));
  await assertFails(setDoc(ref, { ...consentDoc(), acceptedAt: at }));
  await assertFails(setDoc(ref, { ...consentDoc(), extra: 1 }));
});


test('AI sharing is optional and can be toggled only by the verified owner', async () => {
  const db = me();
  const ref = doc(db, 'users/alice/consents/current');
  await assertSucceeds(consent(db)); // health-data consent with AI sharing off
  await assertSucceeds(updateDoc(ref, { aiSharing: true, acceptedAt: serverTimestamp(), createdAt: serverTimestamp() }));
  const saved = await getDoc(ref);
  if (!saved.exists()) throw new Error('Consent document should exist');
  if (saved.data().healthData !== true || saved.data().aiSharing !== true) throw new Error('AI toggle must not weaken health-data consent');
  await assertFails(updateDoc(ref, { healthData: false, acceptedAt: serverTimestamp(), createdAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(me({ email_verified: false }), 'users/alice/consents/current'), {
    aiSharing: false, acceptedAt: serverTimestamp(), createdAt: serverTimestamp(),
  }));
});

test('values are validated', async () => {
  const db = me();
  await consent(db);
  const bad = {
    heartRate: [heart({ bpm: 29 }), heart({ bpm: 251 }), heart({ bpm: 72.5 }), heart({ source: 'guess' }), heart({ note: 'x' }),
      heart({ measuredAt: Timestamp.fromMillis(Date.now() + 3_600_000) })],
    steps: [steps({ count: -1 }), steps({ count: 200001 }), steps({ date: '1/1/26' }), steps({ source: 'bluetooth' }),
      { count: 1, date: '2026-01-01', source: 'healthConnect', createdAt: at }],
    sleep: [sleep({ minutes: 0 }), sleep({ minutes: 1441 }), sleep({ quality: 9 }), sleep({ endAt: Timestamp.fromMillis(at.toMillis() - 1000) })],
  };
  for (const [name, values] of Object.entries(bad)) for (const v of values) await assertFails(addDoc(collection(db, `users/alice/${name}`), v));
  await assertSucceeds(addDoc(collection(db, 'users/alice/steps'), steps()));
  await assertSucceeds(addDoc(collection(db, 'users/alice/sleep'), sleep()));
  await assertSucceeds(addDoc(collection(db, 'users/alice/steps'), { count: 10, date: '2026-01-01', source: 'manual', createdAt: serverTimestamp() }));
});

test('a repeated sync overwrites the same document and cannot change its origin', async () => {
  const db = me();
  await consent(db);
  const ref = doc(db, 'users/alice/steps/hc_2026-01-01');
  await assertSucceeds(setDoc(ref, steps()));
  await assertSucceeds(setDoc(ref, steps({ count: 900 })));
  await assertFails(updateDoc(ref, { source: 'manual' }));
  await assertFails(updateDoc(ref, { createdAt: serverTimestamp() }));
});

test('a batch of 400 readings (the Android app writes up to this many) is accepted', async () => {
  const db = me();
  await consent(db);
  const batch = writeBatch(db);
  for (let i = 0; i < 400; i++) batch.set(doc(db, `users/alice/heartRate/hc_${i}`), heart({ source: 'healthConnect' }));
  await assertSucceeds(batch.commit());
});
