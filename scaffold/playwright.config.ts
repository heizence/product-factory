import { defineConfig, devices } from '@playwright/test';

// 웹 빌드(dist)를 정적으로 띄워 테스트한다. 빌드는 .env.dev 기준 (CI는 로컬 Supabase 값으로 만든 .env.dev).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build:web && npx serve dist -l 4173 -s',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'e2e', testIgnore: /screens\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'screens', testMatch: /screens\.spec\.ts/, use: { ...devices['iPhone 15'], browserName: 'chromium' } },
  ],
});
