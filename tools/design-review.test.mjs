// node --test tools/design-review.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = join(dirname(fileURLToPath(import.meta.url)), 'design-review.mjs');

function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'design-review-'));
  const git = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 't');
  git('config', 'user.email', 't@t');
  writeFileSync(join(dir, 'README.md'), 'x');
  git('add', '.');
  git('commit', '-qm', 'init');
  return { dir, git };
}

const put = (dir, name, body) => {
  mkdirSync(join(dir, 'design/screens'), { recursive: true });
  writeFileSync(join(dir, 'design/screens', name), body);
};

const run = (dir, ...args) => execFileSync('node', [TOOL, ...args], { cwd: dir, encoding: 'utf8' });
const last = (out) => out.trim().split('\n').at(-1);

test('바뀐 화면, 새 화면, 지운 화면을 dev 기준으로 구분한다', () => {
  const { dir, git } = repo();
  git('switch', '-q', '-c', 'dev');
  put(dir, 'SCR-001.web.png', 'a1');
  put(dir, 'SCR-002.web.png', 'b1');
  put(dir, 'SCR-003.mobile.png', 'c1');
  put(dir, 'logo.png', 'l1');
  git('add', '.');
  git('commit', '-qm', 'screens');
  git('switch', '-q', '-c', 'feat/revise-x');
  put(dir, 'SCR-001.web.png', 'a2');
  rmSync(join(dir, 'design/screens/SCR-002.web.png'));
  put(dir, 'SCR-004.ios.png', 'd1');

  const out = run(dir);
  assert.match(out, /^base: dev \([0-9a-f]{7}\)$/m);
  assert.match(last(out), /1 changed, 1 new, 1 removed, 2 unchanged → .*test-results\/design-review\/index\.html$/);
  const html = readFileSync(join(dir, 'test-results/design-review/index.html'), 'utf8');
  assert.match(html, /SCR-001/);
  assert.match(html, /새 화면/);
  assert.match(html, /지운 화면/);
  assert.doesNotMatch(html, /SCR-003\.mobile\.png/);
  for (const f of ['before/SCR-001.web.png', 'after/SCR-001.web.png', 'after/SCR-004.ios.png', 'before/SCR-002.web.png']) {
    assert.ok(existsSync(join(dir, 'test-results/design-review', f)), f);
  }
  assert.equal(readFileSync(join(dir, 'test-results/design-review/before/SCR-001.web.png'), 'utf8'), 'a1');
});

test('dev 가 없으면 HEAD 를 기준으로 쓴다', () => {
  const { dir, git } = repo();
  put(dir, 'SCR-001.web.png', 'a1');
  git('add', '.');
  git('commit', '-qm', 'screens');
  put(dir, 'SCR-001.web.png', 'a2');
  const out = run(dir);
  assert.match(out, /^base: HEAD \([0-9a-f]{7}\)$/m);
  assert.match(last(out), /1 changed, 0 new, 0 removed, 0 unchanged/);
});

test('design/screens 가 없으면 바뀐 화면이 없다고 쓴다', () => {
  const { dir } = repo();
  const out = run(dir);
  assert.match(last(out), /0 changed, 0 new, 0 removed, 0 unchanged/);
  const html = readFileSync(join(dir, 'test-results/design-review/index.html'), 'utf8');
  assert.match(html, /바뀐 화면이 없습니다/);
});

test('--base 와 --out 을 따른다', () => {
  const { dir, git } = repo();
  put(dir, 'SCR-001.web.png', 'a1');
  git('add', '.');
  git('commit', '-qm', 'screens');
  put(dir, 'SCR-001.web.png', 'a2');
  git('add', '.');
  git('commit', '-qm', 'screens2');
  const out = run(dir, '--base', 'HEAD~1', '--out', 'tmp/review');
  assert.match(out, /^base: HEAD~1 /m);
  assert.match(last(out), /1 changed/);
  assert.ok(existsSync(join(dir, 'tmp/review/index.html')));
});
