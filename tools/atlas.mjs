#!/usr/bin/env node
// UI Pattern Atlas(https://github.com/ydj515/ui-pattern-atlas, MIT) 를 패턴 사전으로 쓴다.
// 저장소를 고정된 커밋으로 로컬에 받아 두고, 패턴 정의(TypeScript 객체)를 읽어 검색한다.
//
// 사용:
//   node tools/atlas.mjs sync                 고정 커밋으로 받기(이미 있으면 그 커밋으로 맞춤)
//   node tools/atlas.mjs search <단어...>     이름·별칭·요약·분류에서 찾기 (한국어·영어)
//   node tools/atlas.mjs list [분류]          분류 목록, 또는 한 분류의 패턴 목록
//   node tools/atlas.mjs show <slug>          설명, 언제 쓰나/쓰지 말아야 하나, 대안, 접근성, 코드 파일 경로
//   node tools/atlas.mjs copy <slug> <폴더>   컴포넌트 코드를 제품 저장소로 복사(출처 머리말과 NOTICE 포함)
//
// 데이터 위치: ~/.product-factory/ui-pattern-atlas (PF_ATLAS_DIR 로 바꿀 수 있음)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'https://github.com/ydj515/ui-pattern-atlas.git';
const WEB = 'https://ui-pattern-atlas.pages.dev';
const here = dirname(fileURLToPath(import.meta.url));
const PIN = readFileSync(join(here, 'atlas.lock'), 'utf8').trim();
const DIR = process.env.PF_ATLAS_DIR || join(homedir(), '.product-factory', 'ui-pattern-atlas');
const CATALOG = join(DIR, 'src/entities/pattern/catalog');

const git = (...args) => execFileSync('git', ['-C', DIR, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function sync() {
  if (!existsSync(join(DIR, '.git'))) {
    mkdirSync(dirname(DIR), { recursive: true });
    execFileSync('git', ['clone', '--quiet', '--filter=blob:none', REPO, DIR], { stdio: 'inherit' });
  }
  if (git('rev-parse', 'HEAD') !== PIN) {
    try { git('cat-file', '-e', `${PIN}^{commit}`); } catch { git('fetch', '--quiet', 'origin'); }
    git('checkout', '--quiet', '--detach', PIN);
  }
  console.log(`atlas ${PIN.slice(0, 7)} → ${DIR}`);
}

function ensure() {
  if (!existsSync(CATALOG) || git('rev-parse', 'HEAD') !== PIN) sync();
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

const str = (block, key) => {
  const m = block.match(new RegExp(`\\b${key}:\\s*\\n?\\s*(["'\`])((?:\\\\.|(?!\\1).)*)\\1`, 's'));
  return m ? m[2].replace(/\s+/g, ' ').trim() : '';
};
const list = (block, key) => {
  const m = block.match(new RegExp(`\\b${key}:\\s*\\[([^\\]]*)\\]`, 's'));
  return m ? [...m[1].matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map((x) => x[2]) : [];
};
const srcPath = (spec) => spec.replace(/^@\//, 'src/').replace(/\?raw$/, '');

// 패턴 정의: `slug: "..."` 뒤에 nameKo 와 category 가 있는 객체만 패턴으로 본다(대안 목록의 slug 는 제외)
function index() {
  ensure();
  const patterns = new Map();
  for (const file of walk(CATALOG)) {
    const text = readFileSync(file, 'utf8');
    const starts = [...text.matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)].map((m) => m.index);
    starts.forEach((start, i) => {
      const block = text.slice(start, starts[i + 1] ?? text.length);
      const slug = str(block, 'slug');
      const nameKo = str(block, 'nameKo');
      const category = str(block, 'category');
      if (!slug || !nameKo || !category || patterns.has(slug)) return;
      const guide = block.match(/loadGuide:[^]*?import\(\s*["']([^"']+)["']\s*\)/);
      const sources = [...block.matchAll(/fileName:\s*["']([^"']+)["'][^]*?role:\s*["']([^"']+)["'][^]*?import\(\s*["']([^"']+)["']\s*\)/g)]
        .map((m) => ({ fileName: m[1], role: m[2], path: srcPath(m[3]) }));
      patterns.set(slug, {
        slug, category, nameKo,
        name: str(block, 'name'),
        summary: str(block, 'summary'),
        description: str(block, 'description'),
        aliases: list(block, 'aliases'),
        guide: guide ? srcPath(guide[1]) : null,
        sources,
      });
    });
  }
  return [...patterns.values()];
}

function guideOf(p) {
  const candidates = [p.guide && `${p.guide}.ts`, p.guide && `${p.guide}.tsx`, p.guide].filter(Boolean);
  for (const c of candidates) {
    const f = join(DIR, c);
    if (existsSync(f) && statSync(f).isFile()) {
      const t = readFileSync(f, 'utf8');
      // 한 파일에 여러 패턴의 가이드가 있으면 slug 주변만 자른다
      return { file: c, text: t };
    }
  }
  return null;
}

const cmd = process.argv[2];
const args = process.argv.slice(3);

if (cmd === 'sync') {
  sync();
} else if (cmd === 'search') {
  if (!args.length) { console.error('사용법: atlas.mjs search <단어...>'); process.exit(2); }
  const words = args.map((w) => w.toLowerCase());
  const hits = index()
    .map((p) => {
      const hay = [p.slug, p.name, p.nameKo, p.category, p.summary, p.description, ...p.aliases].join(' ').toLowerCase();
      const score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0) + ([p.name, p.nameKo, ...p.aliases].some((n) => n.toLowerCase() === w) ? 2 : 0), 0);
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
  if (!hits.length) console.log('찾은 패턴이 없습니다. 다른 말(영어 이름, 별칭)로 찾아 보세요.');
  for (const { p } of hits) console.log(`${p.slug.padEnd(28)} ${p.category.padEnd(18)} ${p.nameKo} (${p.name}) — ${p.summary}`);
} else if (cmd === 'list') {
  const all = index();
  if (!args[0]) {
    const counts = {};
    for (const p of all) counts[p.category] = (counts[p.category] || 0) + 1;
    for (const [c, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`${c.padEnd(22)} ${n}`);
    console.log(`\n합계 ${all.length}개. 한 분류 보기: atlas.mjs list <분류>`);
  } else {
    for (const p of all.filter((x) => x.category === args[0])) console.log(`${p.slug.padEnd(28)} ${p.nameKo} — ${p.summary}`);
  }
} else if (cmd === 'show') {
  const p = index().find((x) => x.slug === args[0]);
  if (!p) { console.error(`없는 slug: ${args[0]} (search 로 찾기)`); process.exit(1); }
  console.log(`# ${p.nameKo} (${p.name})  [${p.category}]`);
  console.log(`링크: ${WEB}/patterns/${p.slug}`);
  console.log(`요약: ${p.summary}`);
  if (p.description) console.log(`설명: ${p.description}`);
  if (p.aliases.length) console.log(`별칭: ${p.aliases.join(', ')}`);
  const g = guideOf(p);
  if (g) console.log(`\n## 가이드 (${g.file})\n${g.text.replace(/^import[^\n]*\n+/gm, '').trim()}`);
  console.log('\n## 코드 파일');
  if (!p.sources.length) console.log('(코드 없음: 개념·비교 항목)');
  for (const s of p.sources) console.log(`- ${s.role}: ${join(DIR, s.path)}${existsSync(join(DIR, s.path)) ? '' : ' (파일 없음)'}`);
} else if (cmd === 'copy') {
  const [slug, dest] = args;
  if (!slug || !dest) { console.error('사용법: atlas.mjs copy <slug> <제품 저장소의 폴더, 예: src/components/patterns>'); process.exit(2); }
  const p = index().find((x) => x.slug === slug);
  if (!p) { console.error(`없는 slug: ${slug}`); process.exit(1); }
  const comps = p.sources.filter((s) => s.role === 'Component' && existsSync(join(DIR, s.path)));
  if (!comps.length) { console.error(`${slug}: 복사할 컴포넌트 코드가 없습니다`); process.exit(1); }
  const outDir = join(dest, slug);
  mkdirSync(outDir, { recursive: true });
  const header = `// 출처: UI Pattern Atlas "${p.name}" (${WEB}/patterns/${slug})\n// Copyright (c) 2026 ydj515, MIT License. 원본 커밋 ${PIN.slice(0, 7)}. 디자인 방향에 맞게 고쳐 씁니다.\n`;
  for (const s of comps) {
    const out = join(outDir, basename(s.path));
    if (existsSync(out)) { console.log(`건너뜀(이미 있음): ${out}`); continue; }
    writeFileSync(out, header + readFileSync(join(DIR, s.path), 'utf8'));
    console.log(`복사: ${out}`);
  }
  // 제품 저장소 루트(현재 폴더)의 THIRD_PARTY_NOTICES.md 에 MIT 고지를 한 번만 남긴다
  const notices = 'THIRD_PARTY_NOTICES.md';
  const mark = '## UI Pattern Atlas';
  if (!existsSync(notices) || !readFileSync(notices, 'utf8').includes(mark)) {
    if (!existsSync(notices)) writeFileSync(notices, '# Third-party notices\n');
    appendFileSync(notices, `\n${mark}\n\n${REPO.replace(/\.git$/, '')} — ${WEB}\n\n\`\`\`\n${readFileSync(join(DIR, 'LICENSE'), 'utf8').trim()}\n\`\`\`\n`);
    console.log(`고지 추가: ${notices}`);
  }
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(cmd ? 2 : 0);
}
