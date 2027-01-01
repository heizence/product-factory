#!/usr/bin/env node
// /build 를 시작하기 전에 필요한 것을 한 번에 확인한다. /plan 끝에도 돌린다.
// 비밀값 파일은 변수 이름과 설정 여부만 본다. 값은 절대 출력하지 않는다.
// 사용: npm run build:preflight
// 종료 코드: 0 = 통과(경고는 있을 수 있음), 1 = 사람이 고쳐야 할 것이 있음
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, resolve } from 'node:path';

const results = []; // { level: 'ok' | 'warn' | 'fail', name, detail, fix }
const ok = (name, detail = '') => results.push({ level: 'ok', name, detail });
const warn = (name, detail, fix) => results.push({ level: 'warn', name, detail, fix });
const fail = (name, detail, fix) => results.push({ level: 'fail', name, detail, fix });

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  return { code: r.error ? -1 : r.status, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
};

// 1. Node
const major = Number(process.versions.node.split('.')[0]);
const minor = Number(process.versions.node.split('.')[1]);
major > 22 || (major === 22 && minor >= 13) ? ok('Node', `v${process.versions.node}`) : fail('Node', `v${process.versions.node}`, 'Node 22.13 이상 설치');

// 2. worktree 의 비밀값 파일
const top = run('git', ['rev-parse', '--show-toplevel']).out;
const common = run('git', ['rev-parse', '--path-format=absolute', '--git-common-dir']).out;
const isWorktree = top && common && resolve(common) !== resolve(top, '.git');
if (isWorktree && !existsSync('.env.dev')) {
  warn('worktree 비밀값', '.env.dev 가 이 worktree 에 없음', 'npm run env:link');
}

// 3. .env.dev (env-check 가 이름만 출력한다)
const envCheck = run(process.execPath, ['scripts/env-check.mjs', 'dev']);
envCheck.code === 0
  ? ok('.env.dev', '필요한 변수 모두 설정됨')
  : fail('.env.dev', (envCheck.err.split('\n').pop() || '비어 있는 변수 있음').replace(/^✗\s*/, '').trim(), 'npm run env:init');

// 4. Docker, 개발용 DB
const docker = run('docker', ['info', '--format', '{{.ServerVersion}}']);
if (docker.code !== 0) {
  warn('Docker', '데몬이 꺼져 있음', platform() === 'darwin' ? 'open -a Docker' : 'Docker 실행');
} else {
  ok('Docker', docker.out);
  const db = run('docker', ['compose', 'ps', '--status', 'running', '--services']);
  db.out.split('\n').includes('db') ? ok('개발 DB', '실행 중') : warn('개발 DB', '꺼져 있음', 'npm run db:up && npm run db:migrate');
}

// 5. GitHub: 로그인, push 권한, squash 머지 허용
const auth = run('gh', ['auth', 'status']);
if (auth.code !== 0) {
  fail('gh 로그인', auth.code === -1 ? 'gh 가 설치되지 않음' : '로그인되지 않음', 'gh auth login');
} else {
  ok('gh 로그인');
  const repo = run('gh', ['repo', 'view', '--json', 'viewerPermission,squashMergeAllowed']);
  if (repo.code !== 0) {
    warn('GitHub 저장소', '원격 저장소를 읽지 못함', 'git remote -v 확인');
  } else {
    const r = JSON.parse(repo.out);
    ['ADMIN', 'MAINTAIN', 'WRITE'].includes(r.viewerPermission)
      ? ok('push 권한', r.viewerPermission) : fail('push 권한', r.viewerPermission || '없음', '저장소 쓰기 권한이 있는 계정으로 gh auth login');
    r.squashMergeAllowed ? ok('squash 머지') : fail('squash 머지', '저장소에서 꺼져 있음', 'gh repo edit --enable-squash-merge');
  }
}

// 6. Playwright 브라우저
const pwDir = process.env.PLAYWRIGHT_BROWSERS_PATH
  || (platform() === 'darwin' ? join(homedir(), 'Library/Caches/ms-playwright')
    : platform() === 'win32' ? join(process.env.LOCALAPPDATA || '', 'ms-playwright')
    : join(homedir(), '.cache/ms-playwright'));
const hasChromium = existsSync(pwDir) && readdirSync(pwDir).some((n) => n.startsWith('chromium'));
hasChromium ? ok('Playwright 브라우저') : warn('Playwright 브라우저', 'chromium 없음', 'npx playwright install chromium');

// 7. 작업 트리
const dirty = run('git', ['status', '--porcelain']).out.split('\n').filter((l) => l && !l.endsWith('.claude/launch.json'));
dirty.length ? warn('작업 트리', `커밋하지 않은 변경 ${dirty.length}개`, '커밋하거나 정리') : ok('작업 트리', '깨끗함');

// 출력
const mark = { ok: '✓', warn: '!', fail: '✗' };
for (const r of results) {
  console.log(`${mark[r.level]} ${r.name}${r.detail ? ` — ${r.detail}` : ''}${r.fix && r.level !== 'ok' ? `\n    → ${r.fix}` : ''}`);
}
const fails = results.filter((r) => r.level === 'fail').length;
const warns = results.filter((r) => r.level === 'warn').length;
console.log(`\n사람이 고칠 것 ${fails}개, 스스로 고칠 수 있는 것 ${warns}개`);
process.exit(fails ? 1 : 0);
