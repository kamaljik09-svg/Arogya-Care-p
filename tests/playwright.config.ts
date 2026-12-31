import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:5173', ...devices['Pixel 5'], viewport: { width: 360, height: 740 } },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173 --strictPort',
    cwd: '..',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: false,
    env: {
      VITE_USE_EMULATORS: 'true',
      VITE_FIREBASE_API_KEY: 'demo-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'demo-aarogya.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'demo-aarogya',
      VITE_FIREBASE_APP_ID: '1:1:web:demo',
    },
  },
});
