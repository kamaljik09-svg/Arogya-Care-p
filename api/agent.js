// Server-side assistant. Keys never reach the browser. Safety checks run before anything else after sign-in.
import { getUser, limited } from './_lib/auth.js';
import { buildGraph, cleanHistory } from './_lib/assistantGraph.js';
import { screen, REPLIES } from './_lib/safety.js';
import { hasPersonalHealthPayload, hasAiSharingConsent } from './_lib/privacy.js';

async function callOpenAI(messages) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', max_tokens: 500, messages }),
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error(`model ${r.status}`);
  const text = (await r.json()).choices?.[0]?.message?.content;
  if (!text) throw new Error('empty answer');
  return text;
}
const graph = buildGraph(callOpenAI);
async function hasStoredAiConsent(req, uid) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (!token || !projectId) return false;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${uid}/consents/current`;
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return false;
    const fields = (await r.json()).fields || {};
    return { aiSharing: fields.aiSharing?.booleanValue === true, healthData: fields.healthData?.booleanValue === true };
  } catch {
    return null;
  }
}


export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Please sign in again.' });
  // data, heartRate and sessionSteps are what DevicesPage already sends.
  const { question = '', mode = 'assistant', history, records, consent, aiSharing, data, heartRate, sessionSteps } = req.body || {};
  const q = String(question).slice(0, 1000).trim();
  if (!q) return res.status(400).json({ error: 'Type a question.' });
  const safetyKind = screen(q);
  if (safetyKind) return res.json({ answer: REPLIES[safetyKind], kind: safetyKind });
  if (JSON.stringify({ history, records, data, heartRate, sessionSteps }).length > 12000) {
    return res.status(413).json({ error: 'This request is too large. Send a shorter question or fewer records.' });
  }
  const storedConsent = await hasStoredAiConsent(req, user.localId);
  if (!hasAiSharingConsent({ aiSharing }, storedConsent)) {
    return res.status(403).json({ error: 'AI sharing is off. Enable it in Privacy before sending a question to the AI service.' });
  }
  const hasPersonalRecords = hasPersonalHealthPayload({ records, data, heartRate, sessionSteps });
  if (hasPersonalRecords && consent !== true) {
    return res.status(403).json({ error: 'Sharing saved health records needs your approval for this question.' });
  }
  {
    if (limited(user.localId, 8)) return res.status(429).json({ error: 'Please wait a minute and try again.' });
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'The AI assistant is not configured yet.' });
  }
  try {
    const out = await graph.invoke({
      question: q, mode, history: cleanHistory(history), consent,
      records: records ?? data, extra: { heartRate, sessionSteps },
    });
    return res.json({ answer: out.answer, kind: out.kind });
  } catch {
    return res.status(502).json({ error: 'The AI service failed. Try again.' });
  }
}
