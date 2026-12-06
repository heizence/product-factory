import { test } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { screens } from './screens';

// UPDATE_MOCKUP=1 (npm run mockup:screens): 목업 기준 스크린샷을 design/screens/ 에 저장 (/plan)
// 그 외 (npm run e2e:screens): 현재 화면을 test-results/screens/ 에 저장하고 목업과의 차이 비율을
//   SCR-NNN.<web|mobile>.json 과 .diff.png 로 남긴다 (/build QA). 차이가 커도 테스트는 실패시키지 않는다.
//   실제 데이터 때문에 생긴 의도된 차이가 있으므로, 기준(2%)을 넘는 화면은 사람이 보듯 나란히 보고 판정한다.
const update = !!process.env.UPDATE_MOCKUP;
const outDir = update ? 'design/screens' : 'test-results/screens';

// 겹치는 영역은 픽셀 비교, 크기가 다른 부분은 모두 다른 픽셀로 센다
function diffRatio(basePath: string, currentPath: string, diffPath: string): number {
  const a = PNG.sync.read(readFileSync(basePath));
  const b = PNG.sync.read(readFileSync(currentPath));
  const w = Math.min(a.width, b.width);
  const h = Math.min(a.height, b.height);
  const crop = (img: PNG): Buffer => {
    if (img.width === w && img.height === h) return img.data;
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) img.data.copy(out, y * w * 4, y * img.width * 4, y * img.width * 4 + w * 4);
    return out;
  };
  const diff = new PNG({ width: w, height: h });
  const changed = pixelmatch(crop(a), crop(b), diff.data, w, h, { threshold: 0.1 });
  writeFileSync(diffPath, PNG.sync.write(diff));
  const total = Math.max(a.width, b.width) * Math.max(a.height, b.height);
  return (changed + (total - w * h)) / total;
}

for (const s of screens) {
  test(`${s.id} ${s.name}`, async ({ page }, info) => {
    const kind = info.project.name === 'screens-mobile' ? 'mobile' : 'web';
    const name = `${s.id}.${kind}`;
    mkdirSync(outDir, { recursive: true });
    await page.goto(s.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });

    const base = `design/screens/${name}.png`;
    if (update || !existsSync(base)) return;
    const ratio = diffRatio(base, `${outDir}/${name}.png`, `${outDir}/${name}.diff.png`);
    writeFileSync(`${outDir}/${name}.json`, JSON.stringify({ id: s.id, kind, ratio: Number(ratio.toFixed(4)) }) + '\n');
    info.annotations.push({ type: 'diff', description: `${(ratio * 100).toFixed(1)}%` });
  });
}
