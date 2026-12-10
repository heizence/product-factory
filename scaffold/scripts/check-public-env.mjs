#!/usr/bin/env node
// 커밋 전 검사: 비밀값이 앱 번들이나 저장소로 새어 나가지 않게 막는다.
// 1) 값이 든 .env 파일이 스테이징됐는가
// 2) 비밀처럼 보이는 이름이 공개값 접두사(Expo: EXPO_PUBLIC_, 웹: VITE_)로 시작하는가
// 3) 스테이징된 변경에 키처럼 보이는 문자열이 있는가
import { execSync } from 'node:child_process';

// core.quotePath=false: 한글 파일 이름을 따옴표·8진수로 바꾸지 않게 한다.
// maxBuffer: package-lock.json 같은 큰 변경도 읽을 수 있게 넉넉히 둔다(기본 1MB).
const GIT = 'git -c core.quotePath=false';
const EXEC_OPTS = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 };
const staged = execSync(`${GIT} diff --cached --name-only -z --diff-filter=ACM`, EXEC_OPTS)
  .split('\0').filter(Boolean);
const errors = [];

for (const f of staged) {
  if (/(^|\/)\.env(\.(dev|prod|stage|local))?$/.test(f)) errors.push(`${f}: 값이 든 env 파일은 커밋할 수 없습니다`);
}

const SECRETISH = /(?:EXPO_PUBLIC|VITE)_[A-Z0-9_]*(SECRET|SERVICE_ROLE|PASSWORD|PRIVATE|TOKEN|ACCESS_KEY)/;
const KEYLIKE = [
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'Supabase secret key'],
  [/service_role/i, 'service_role 문자열'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, '개인 키'],
  [/\bsk_live_[A-Za-z0-9]{10,}/, 'Stripe live key'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'GitHub 토큰'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
];

const diff = staged.length
  ? execSync(`${GIT} diff --cached -U0 -- ${staged.map((f) => `'${f.replace(/'/g, "'\\''")}'`).join(' ')}`, EXEC_OPTS)
  : '';
let file = '';
for (const line of diff.split('\n')) {
  if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
  if (!line.startsWith('+') || line.startsWith('+++')) continue;
  if (file.endsWith('check-public-env.mjs') || file.endsWith('.md')) continue;
  if (SECRETISH.test(line)) errors.push(`${file}: 비밀값 이름이 공개값 접두사로 시작합니다 → ${line.match(SECRETISH)[0]}`);
  for (const [re, label] of KEYLIKE) {
    // supabase init 이 만든 설정 파일은 주석에 역할 이름 'service_role'을 쓴다. 이 단어 규칙만 건너뛰고, 실제 키 형태 규칙은 그대로 검사한다.
    if (label === 'service_role 문자열' && /^supabase\/config\.(jsonc|toml)$/.test(file)) continue;
    if (re.test(line)) errors.push(`${file}: ${label}로 보이는 문자열이 있습니다`);
  }
}

if (errors.length) {
  console.error('✗ 커밋 중단 — 비밀값 검사\n' + [...new Set(errors)].map((e) => '  - ' + e).join('\n'));
  console.error('\n의도한 것이 맞다면 내용을 고친 뒤 다시 커밋하세요. 검사를 끄지 마세요.');
  process.exit(1);
}
