import { defineConfig, devices } from '@playwright/test';

// Deux serveurs sur des ports différents : deux origines distinctes, pour
// tester les formulaires de paiement intégrés depuis un autre site.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:8123' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    { command: 'python3 -m http.server 8123 --bind 127.0.0.1', url: 'http://127.0.0.1:8123/test.html', reuseExistingServer: !process.env.CI, stderr: 'ignore' },
    { command: 'python3 -m http.server 8124 --bind 127.0.0.1', url: 'http://127.0.0.1:8124/test.html', reuseExistingServer: !process.env.CI, stderr: 'ignore' },
  ],
});
