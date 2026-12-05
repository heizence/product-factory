#!/usr/bin/env node
// .env.<env> 에 .env.example 의 변수가 모두 채워져 있는지 확인한다.
// 값은 절대 출력하지 않는다. 변수 이름과 설정 여부만 보여 준다.
// 사용: node scripts/env-check.mjs <dev|stage|prod>
import { readFileSync, existsSync } from 'node:fs';

const env = process.argv[2];
if (!['dev', 'stage', 'prod'].includes(env)) {
  console.error('사용법: npm run env:check -- <dev|stage|prod>');
  process.exit(2);
}

// .env.example 에서 "# [dev,prod] 설명" 다음 줄의 변수 이름을 모은다
const required = [];
let scope = null;
for (const line of readFileSync('.env.example', 'utf8').split('\n')) {
  const tag = line.match(/^#\s*\[([a-z,]+)\]/);
  if (tag) { scope = tag[1].split(','); continue; }
  const v = line.match(/^([A-Z][A-Z0-9_]*)=/);
  if (v) { if (scope?.includes(env)) required.push(v[1]); scope = null; }
}

const file = `.env.${env}`;
if (!existsSync(file)) {
  console.error(`✗ ${file} 이 없습니다. cp .env.example ${file} 후 값을 채워 주세요.`);
  process.exit(1);
}

const filled = new Set();
for (const line of readFileSync(file, 'utf8').split('\n')) {
  const m = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/);
  if (m && m[2].replace(/^["']|["']$/g, '').trim() !== '') filled.add(m[1]);
}

const missing = required.filter((n) => !filled.has(n));
for (const n of required) console.log(`${filled.has(n) ? '✓' : '✗'} ${n}`);
if (missing.length) {
  console.error(`\n${file}: 비어 있는 변수 ${missing.length}개 — ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`\n${file}: 필요한 변수 ${required.length}개 모두 설정됨`);
