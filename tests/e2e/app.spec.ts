import { expect, test, Page } from '@playwright/test';

const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const password = 'Passw0rd123';

async function signIn(page: Page) {
  const email = `e2e-${Date.now()}@example.com`;
  const made = await page.request.post(`${AUTH}/accounts:signUp?key=demo-key`, { data: { email, password, returnSecureToken: true } });
  const { localId } = await made.json();
  await page.request.post(`${AUTH}/projects/demo-aarogya/accounts:update`, { headers: { Authorization: 'Bearer owner' }, data: { localId, emailVerified: true } });
  await page.addInitScript(() => localStorage.setItem('arogya_hasSeenWelcome', 'true'));
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('form button.cta').click();
  await page.waitForURL('**/dashboard');
}

async function agree(page: Page) {
  await page.getByLabel(/I agree to AarogyaCare/).check();
  await page.getByLabel('I am 18 or older.').check();
  await page.getByRole('button', { name: 'Agree and continue' }).click();
}

// Test double for the sensor. It exists only in this test, never in the app.
const fakeSensor = () => {
  const characteristic = Object.assign(new EventTarget(), {
    value: new DataView(Uint8Array.from([0, 72]).buffer),
    async startNotifications() { setTimeout(() => this.dispatchEvent(new Event('characteristicvaluechanged')), 50); },
  });
  const server = { async getPrimaryService(name: string) { if (name !== 'heart_rate') throw new Error('none'); return { getCharacteristic: async () => characteristic }; } };
  const device = Object.assign(new EventTarget(), { name: 'Test strap', gatt: { connect: async () => server, disconnect() {} } });
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => device } });
};

test('consent is required, a reading is saved, and it fits 360px', async ({ page }) => {
  await page.addInitScript(fakeSensor);
  await signIn(page);
  await page.goto('/devices');
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toBeVisible();
  await agree(page);
  await expect(page.getByText('No readings saved yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Connect a device' }).click();
  await expect(page.getByText(/72 bpm/).first()).toBeVisible();
  await expect(page.getByText(/Saved 72 bpm/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('download and delete the account', async ({ page }) => {
  await signIn(page);
  await page.goto('/privacy');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download my data' }).click()]);
  expect(file.suggestedFilename()).toContain('aarogyacare-data-');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByLabel('Type DELETE to confirm').fill('DELETE');
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  await page.waitForURL('http://127.0.0.1:5173/');
});

test('emergency pages do not ask for consent', async ({ page }) => {
  await signIn(page);
  await page.goto('/emergency-contacts');
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toHaveCount(0);
});
