import { test } from '@playwright/test';
import { screens } from './screens';

// UPDATE_MOCKUP=1 (npm run mockup:screens): 목업 기준 스크린샷을 design/screens/ 에 저장 (/plan)
// 그 외 (npm run e2e:screens): 현재 화면을 test-results/screens/ 에 저장해 목업과 비교 (/build QA)
const dir = process.env.UPDATE_MOCKUP ? 'design/screens' : 'test-results/screens';

for (const s of screens) {
  test(`${s.id} ${s.name}`, async ({ page }) => {
    await page.goto(s.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${dir}/${s.id}.web.png`, fullPage: true });
  });
}
