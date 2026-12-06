#!/usr/bin/env node
// git worktree 에는 gitignore 된 비밀값 파일이 따라오지 않는다.
// 원본 checkout 에 있는 파일을 이 worktree 에 심볼릭 링크로 연결한다.
// 파일 내용은 절대 읽거나 출력하지 않는다. 경로와 있음/없음만 다룬다.
// 사용: npm run env:link
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, symlinkSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const FILES = ['.env.dev', '.env.prod', '.env.stage', '.env.local', 'supabase/functions/.env'];

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const here = resolve(git('rev-parse', '--show-toplevel'));
// worktree list 의 첫 항목이 원본 checkout 이다
const main = resolve(git('worktree', 'list', '--porcelain').split('\n')[0].replace(/^worktree /, ''));

if (here === main) {
  console.log('원본 checkout 입니다. 연결할 것이 없습니다.');
  process.exit(0);
}

let linked = 0;
for (const f of FILES) {
  const src = join(main, f);
  const dst = join(here, f);
  let exists = false;
  try { lstatSync(dst); exists = true; } catch {}
  if (exists) { console.log(`= ${f} (이미 있음)`); continue; }
  if (!existsSync(src)) { console.log(`- ${f} (원본에 없음)`); continue; }
  mkdirSync(dirname(dst), { recursive: true });
  symlinkSync(src, dst);
  console.log(`✓ ${f} → 원본 checkout`);
  linked++;
}
console.log(`\n${linked}개 연결`);
