import { defineConfig, devices } from '@playwright/test';

// 빌드한 서버를 개발 DB 로 띄워 테스트한다. 값은 .env.dev (CI 는 npm run env:init 이 만든 것).
const baseURL = 'http://localhost:4173';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build:web && npx dbmate --no-dump-schema up && node dist/server.js',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { PORT: '4173', BASE_URL: baseURL, ADMIN_EMAILS: 'admin@example.com', GA_MEASUREMENT_ID: 'G-TEST' },
  },
  projects: [
    { name: 'e2e', testIgnore: /screens\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    // 화면 비교: 데스크톱 1440 → SCR-NNN.web.png, 모바일 390 → SCR-NNN.mobile.png
    { name: 'screens', testMatch: /screens\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'screens-mobile', testMatch: /screens\.spec\.ts/, use: { ...devices['iPhone 15'], browserName: 'chromium', viewport: { width: 390, height: 844 } } },
  ],
});
