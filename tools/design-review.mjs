#!/usr/bin/env node
// 목업 전/후 비교 페이지를 만든다. /revise 가 코드를 고치기 전에 사람에게 보여 준다.
// 전: 기준 커밋에 커밋된 design/screens/*.png. 후: 작업 폴더의 같은 파일(커밋 안 한 것 포함).
//
// 사용 (제품 저장소 루트에서):
//   node <플러그인>/tools/design-review.mjs [--base <ref>] [--out <폴더>]
//   --base  기본: dev 와의 merge-base → 없으면 origin/dev 와의 merge-base → 없으면 HEAD
//   --out   기본: test-results/design-review (gitignore 됨)
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SCREENS = 'design/screens';
const KINDS = { web: '웹 1440', mobile: '모바일 390', ios: 'iOS' };
const KIND_ORDER = ['web', 'mobile', 'ios'];

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const git = (...a) => execFileSync('git', a, { encoding: 'buffer', stdio: ['ignore', 'pipe', 'ignore'] });
const gitText = (...a) => git(...a).toString('utf8').trim();
const tryGit = (...a) => { try { return gitText(...a); } catch { return null; } };

function pickBase() {
  const given = arg('--base');
  if (given) return { label: given, sha: gitText('rev-parse', '--verify', `${given}^{commit}`) };
  for (const ref of ['dev', 'origin/dev']) {
    const sha = tryGit('merge-base', 'HEAD', ref);
    if (sha) return { label: ref, sha };
  }
  return { label: 'HEAD', sha: tryGit('rev-parse', '--verify', 'HEAD^{commit}') };
}

function beforeFiles(sha) {
  if (!sha) return new Map();
  const names = tryGit('ls-tree', '--name-only', `${sha}:${SCREENS}`);
  const map = new Map();
  for (const name of (names || '').split('\n').filter((n) => n.endsWith('.png'))) {
    map.set(name, git('show', `${sha}:${SCREENS}/${name}`));
  }
  return map;
}

function afterFiles() {
  const map = new Map();
  if (!existsSync(SCREENS)) return map;
  for (const name of readdirSync(SCREENS).filter((n) => n.endsWith('.png'))) {
    map.set(name, readFileSync(join(SCREENS, name)));
  }
  return map;
}

function parse(name) {
  const m = name.match(/^(SCR-\d+)\.(web|mobile|ios)\.png$/);
  return m ? { screen: m[1], kind: m[2] } : { screen: '기타', kind: name };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function screenNames() {
  // e2e/screens.ts 의 { id: 'SCR-001', ..., name: '홈' } 에서 이름을 읽는다. 없으면 비워 둔다.
  const names = {};
  if (!existsSync('e2e/screens.ts')) return names;
  const src = readFileSync('e2e/screens.ts', 'utf8');
  for (const m of src.matchAll(/^\s*\{[^}\n]*id:\s*'(SCR-\d+)'[^}\n]*name:\s*'([^']*)'/gm)) names[m[1]] = m[2];
  return names;
}

function page(rows, counts, base, unchanged) {
  const names = screenNames();
  const status = { changed: '바뀜', new: '새 화면', removed: '지운 화면' };
  const cell = (dir, row) => row[dir]
    ? `<img src="${dir}/${esc(row.name)}" alt="${esc(row.name)} ${dir === 'before' ? '전' : '후'}">`
    : `<div class="empty">${row.status === 'new' ? '새 화면' : '지운 화면'}</div>`;
  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r.screen)) groups.set(r.screen, []);
    groups.get(r.screen).push(r);
  }
  const body = rows.length === 0
    ? '<p class="none">바뀐 화면이 없습니다.</p>'
    : [...groups].map(([screen, list]) => `
<section>
  <h2>${esc(screen)}${names[screen] ? ` <span>${esc(names[screen])}</span>` : ''}</h2>
  ${list.map((r) => `
  <div class="row ${r.kind === 'web' ? 'wide' : 'narrow'}">
    <h3>${esc(KINDS[r.kind] || r.kind)} <em class="${r.status}">${status[r.status]}</em></h3>
    <figure><figcaption>전</figcaption>${cell('before', r)}</figure>
    <figure><figcaption>후</figcaption>${cell('after', r)}</figure>
  </div>`).join('')}
</section>`).join('');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>디자인 전/후 비교</title>
<style>
  :root { color-scheme: light; --ink: #1d1d1f; --muted: #6e6e73; --line: #e3e3e6; --bg: #f6f6f7; }
  body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Apple SD Gothic Neo", sans-serif; color: var(--ink); background: var(--bg); }
  header { padding: 24px 32px 16px; border-bottom: 1px solid var(--line); background: #fff; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  header p { margin: 0; color: var(--muted); }
  main { padding: 8px 32px 48px; }
  section { margin-top: 32px; }
  h2 { font-size: 17px; margin: 0 0 12px; }
  h2 span { font-weight: 400; color: var(--muted); }
  .row { display: grid; gap: 16px; margin-bottom: 24px; background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 16px; }
  .row.wide { grid-template-columns: 1fr 1fr; }
  .row.narrow { grid-template-columns: minmax(0, 300px) minmax(0, 300px); }
  .row h3 { grid-column: 1 / -1; font-size: 14px; margin: 0; }
  em { font-style: normal; font-size: 12px; padding: 1px 6px; border-radius: 4px; margin-left: 6px; background: #ececef; }
  em.new { background: #e3f1e6; } em.removed { background: #f6e3e3; }
  figure { margin: 0; }
  figcaption { font-size: 12px; color: var(--muted); margin-bottom: 6px; }
  img { display: block; width: 100%; height: auto; border: 1px solid var(--line); border-radius: 4px; }
  .empty { display: grid; place-items: center; min-height: 160px; border: 1px dashed var(--line); border-radius: 4px; color: var(--muted); }
  .none { margin-top: 32px; color: var(--muted); }
</style>
</head>
<body>
<header>
  <h1>디자인 전/후 비교</h1>
  <p>전: ${esc(base.label)}${base.sha ? ` (${base.sha.slice(0, 7)})` : ''} · 후: 작업 폴더 · 바뀜 ${counts.changed} · 새 화면 ${counts.new} · 지운 화면 ${counts.removed} · 그대로 ${unchanged}</p>
</header>
<main>${body}
</main>
</body>
</html>
`;
}

function main() {
  const out = resolve(arg('--out') || 'test-results/design-review');
  const base = pickBase();
  console.log(`base: ${base.label} (${base.sha ? base.sha.slice(0, 7) : '커밋 없음'})`);

  const before = beforeFiles(base.sha);
  const after = afterFiles();
  const rows = [];
  let unchanged = 0;
  for (const name of new Set([...before.keys(), ...after.keys()])) {
    const b = before.get(name);
    const a = after.get(name);
    const st = !b ? 'new' : !a ? 'removed' : b.equals(a) ? null : 'changed';
    if (!st) { unchanged++; continue; }
    rows.push({ name, ...parse(name), status: st, before: !!b, after: !!a });
  }
  const order = { changed: 0, new: 1, removed: 2 };
  rows.sort((x, y) => order[x.status] - order[y.status]
    || (x.screen === '기타') - (y.screen === '기타')
    || x.screen.localeCompare(y.screen)
    || KIND_ORDER.indexOf(x.kind) - KIND_ORDER.indexOf(y.kind));
  // 같은 화면은 한데 모으되, 화면 순서는 그 화면의 가장 앞선 상태를 따른다.
  const first = new Map();
  rows.forEach((r, i) => { if (!first.has(r.screen)) first.set(r.screen, i); });
  rows.sort((x, y) => first.get(x.screen) - first.get(y.screen) || KIND_ORDER.indexOf(x.kind) - KIND_ORDER.indexOf(y.kind));

  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'before'), { recursive: true });
  mkdirSync(join(out, 'after'), { recursive: true });
  for (const r of rows) {
    if (r.before) writeFileSync(join(out, 'before', r.name), before.get(r.name));
    if (r.after) copyFileSync(join(SCREENS, r.name), join(out, 'after', r.name));
  }
  const counts = { changed: 0, new: 0, removed: 0 };
  for (const r of rows) counts[r.status]++;
  writeFileSync(join(out, 'index.html'), page(rows, counts, base, unchanged));
  console.log(`design-review: ${counts.changed} changed, ${counts.new} new, ${counts.removed} removed, ${unchanged} unchanged → ${join(out, 'index.html')}`);
}

main();
