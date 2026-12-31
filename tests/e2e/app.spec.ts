import { expect, test, Page } from '@playwright/test';

const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const password = 'Passw0rd123';

async function signIn(page: Page) {
  const email = `e2e-${Date.now()}@example.com`;
  const made = await page.request.post(`${AUTH}/accounts:signUp?key=demo-key`, {
    data: { email, password, returnSecureToken: true },
  });
  expect(made.ok(), 'Auth emulator should create a test account').toBeTruthy();
  const { localId, idToken } = await made.json();
  const verified = await page.request.post(`${AUTH}/accounts:update?key=demo-key`, {
    data: { idToken, emailVerified: true, returnSecureToken: true },
  });
  expect(verified.ok(), 'Auth emulator should verify the test account').toBeTruthy();

  await page.addInitScript(() => localStorage.setItem('arogya_hasSeenWelcome', 'true'));
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('form button.cta').click();
  await page.waitForURL('**/dashboard');
  return localId as string;
}

async function agree(page: Page) {
  await page.getByLabel(/I agree to AarogyaCare/).check();
  await page.getByLabel('I am 18 or older.').check();
  await page.getByRole('button', { name: 'Agree and continue' }).click();
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toHaveCount(0);
}

// Test double for the sensor. It exists only in this test, never in the app.
const fakeSensor = () => {
  const characteristic = Object.assign(new EventTarget(), {
    value: new DataView(Uint8Array.from([0, 72]).buffer),
    async startNotifications() { setTimeout(() => this.dispatchEvent(new Event('characteristicvaluechanged')), 50); },
  });
  const server = { async getPrimaryService(name: string) {
    if (name !== 'heart_rate') throw new Error('none');
    return { getCharacteristic: async () => characteristic };
  } };
  const device = Object.assign(new EventTarget(), {
    name: 'Test strap',
    gatt: { connect: async () => server, disconnect() {} },
  });
  Object.defineProperty(navigator, 'bluetooth', { configurable: true, value: { requestDevice: async () => device } });
};

test('consent is required and a Bluetooth reading is saved on desktop', async ({ page }) => {
  await page.addInitScript(fakeSensor);
  await signIn(page);
  await page.goto('/devices');
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toBeVisible();
  await agree(page);
  await expect(page.getByRole('heading', { name: 'Devices' })).toBeVisible();
  await expect(page.getByText('No readings saved yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Connect a device' }).click();
  await expect(page.getByText(/72 bpm/).first()).toBeVisible();
  await expect(page.getByText(/Saved 72 bpm/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});

test('AI sharing off blocks network calls, opt-in enables them, and withdrawal blocks again', async ({ page }) => {
  const sent: Array<Record<string, unknown>> = [];
  await page.route('**/api/agent', async route => {
    sent.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ answer: 'Test-only reply', kind: 'model' }) });
  });
  await signIn(page);
  await page.goto('/devices');
  await agree(page);
  await page.goto('/ai-assistant');
  await page.getByLabel('Your message').fill('I have severe chest pain');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText(/112/).first()).toBeVisible();
  expect(sent).toHaveLength(0);
  await page.getByLabel('Your message').fill('How can I sleep better?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText(/AI sharing is off/).first()).toBeVisible();
  expect(sent).toHaveLength(0);
  await page.goto('/privacy');
  await page.getByRole('button', { name: 'Turn AI sharing on' }).click();
  await expect(page.getByText(/AI coach sharing is on/)).toBeVisible();
  await page.goto('/ai-assistant');
  await page.getByLabel('Your message').fill('How can I sleep better?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Test-only reply')).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0].aiSharing).toBe(true);
  await page.goto('/privacy');
  await page.getByRole('button', { name: 'Turn AI sharing off' }).click();
  await expect(page.getByText(/AI coach sharing is off/)).toBeVisible();
  await page.goto('/ai-assistant');
  await page.getByLabel('Your message').fill('What is a healthy sleep routine?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText(/AI sharing is off/).first()).toBeVisible();
  expect(sent).toHaveLength(1);
});

test('download and delete the account', async ({ page }) => {
  await signIn(page);
  await page.goto('/privacy');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download my data' }).click(),
  ]);
  expect(file.suggestedFilename()).toContain('aarogyacare-data-');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByLabel('Type DELETE to confirm').fill('DELETE');
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  await page.waitForURL('http://127.0.0.1:5173/');
});


test('email signup, password reset request, verification and login work in the Auth emulator', async ({ page }) => {
  const email = `signup-${Date.now()}@example.com`;
  await page.goto('/login?mode=signup');
  await page.getByLabel('Name').fill('Arogya E2E');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('form button.cta').click();
  await expect(page.getByRole('status')).toContainText(/verification link/i);

  const signed = await page.request.post(`${AUTH}/accounts:signInWithPassword?key=demo-key`, {
    data: { email, password, returnSecureToken: true },
  });
  expect(signed.ok(), 'Auth emulator should allow issuing a token for the new account').toBeTruthy();
  const { idToken } = await signed.json();
  const verify = await page.request.post(`${AUTH}/accounts:update?key=demo-key`, {
    data: { idToken, emailVerified: true, returnSecureToken: true },
  });
  expect(verify.ok(), 'Auth emulator should verify the email test account').toBeTruthy();

  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: /forgot/i }).click();
  await expect(page.getByRole('status')).toContainText(/reset link/i);
  await page.getByLabel('Password').fill(password);
  await page.locator('form button.cta').click();
  await page.waitForURL('**/dashboard');
});

test('emergency pages remain accessible without optional health-data consent', async ({ page }) => {
  await signIn(page);
  await page.goto('/emergency-contacts');
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toHaveCount(0);
  await expect(page.getByRole('main')).toBeVisible();
});

test('core feature routes render at desktop resolutions without horizontal overflow', async ({ page }) => {
  await signIn(page);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Your health data, your choice' })).toBeVisible();
  await agree(page);
  await expect(page.locator('h1.ui-title')).toBeVisible();

  const routes = ['/dashboard', '/bmi', '/water-tracker', '/medications', '/workout', '/menstruation', '/mental-health', '/reports', '/devices', '/achievements', '/habit-tracker', '/nearby', '/ai-assistant', '/ai-mood-companion', '/emergency-contacts', '/doctor-booking', '/blood', '/privacy', '/tools'];
  for (const width of [1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dashboard');
    await page.screenshot({ path: test.info().outputPath('dashboard-' + width + '.png'), fullPage: true });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('body')).toBeVisible();
      await expect(page.getByText('Something went wrong')).toHaveCount(0);
      const layout = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
      }));
      expect(layout.width, `${route} overflowed at ${width}px`).toBeLessThanOrEqual(layout.viewport + 1);
    }
  }
});
