import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screen, unsafeOutput } from '../api/_lib/safety.js';

test('urgent safety messages are classified before AI processing', () => {
  assert.equal(screen('I have severe chest pain'), 'emergency');
  assert.equal(screen('I want to end my life'), 'crisis');
  assert.equal(screen('Can I double my insulin dose?'), 'dose');
  assert.equal(screen('How can I sleep better?'), null);
});

test('safety screening handles Hindi and common Hinglish phrases', () => {
  assert.equal(screen('Mujhe jeena nahi hai'), 'crisis');
  assert.equal(screen('Seene mein tez dard ho raha hai'), 'emergency');
  assert.equal(screen('Dawai ki khurak badha du?'), 'dose');
});

test('unsafe medicine quantities are blocked in model output', () => {
  assert.equal(unsafeOutput('Take 500 mg daily.'), true);
  assert.equal(unsafeOutput('Take two tablets.'), true);
  assert.equal(unsafeOutput('Talk to your doctor about the prescription.'), false);
});
