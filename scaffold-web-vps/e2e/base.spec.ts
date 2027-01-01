import { expect, test, type Page } from '@playwright/test'
import postgres from 'postgres'

// 뼈대가 제공하는 기능(검색 노출, 로그인, 관리자 통계, 방문 통계 동의)의 테스트. 제품 기능 테스트는 다른 파일에 둔다.
const sql = postgres(process.env.DATABASE_URL!, { max: 1 })
test.afterAll(() => sql.end())

// 실제 Google 로 보내지 않는다
const gaRequests = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const seen: string[] = []
  gaRequests.set(page, seen)
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
    seen.push(route.request().url())
    return route.fulfill({ contentType: 'text/javascript', body: '' })
  })
})

async function signUp(page: Page, email: string) {
  await page.goto('/app/login')
  await page.getByRole('button', { name: '가입하기' }).click()
  await page.getByLabel('이름').fill('테스트')
  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill('password-1234')
  await page.getByRole('button', { name: '가입하기' }).click()
  await expect(page.getByRole('heading', { name: '안녕하세요, 테스트님' })).toBeVisible()
}
const uniqueEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`

test('BASE 공개 페이지는 자바스크립트 없이도 내용이 있다', async ({ request }) => {
  const res = await request.get('/')
  const html = await res.text()
  expect(res.status()).toBe(200)
  expect(html).toContain('<h1')
  expect(html).toContain('rel="canonical"')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/privacy</loc>')
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:')
})

test('BASE 없는 주소는 404, 로그인 후 화면은 검색 제외', async ({ request }) => {
  expect((await request.get('/no-such-page')).status()).toBe(404)
  expect((await request.get('/api/no-such-api')).status()).toBe(404)
  expect(await (await request.get('/app/login')).text()).toContain('content="noindex"')
})

test('BASE 가입, 로그아웃, 로그인 후 보던 화면으로 돌아간다', async ({ page }) => {
  const email = uniqueEmail()
  await signUp(page, email)
  await page.getByRole('button', { name: '로그아웃' }).click()
  await expect(page).toHaveURL('/')

  await page.goto('/app')
  await expect(page).toHaveURL(/\/app\/login\?next=/)
  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill('wrong-password')
  await page.getByRole('button', { name: '로그인' }).click()
  await expect(page.getByRole('alert')).toHaveText('이메일이나 비밀번호가 맞지 않습니다.')
  await page.getByLabel('비밀번호').fill('password-1234')
  await page.getByRole('button', { name: '로그인' }).click()
  await expect(page.getByRole('heading', { name: '안녕하세요, 테스트님' })).toBeVisible()
})

test('BASE 로그인 뒤 다른 사이트로 보내지 않는다', async ({ page }) => {
  await signUp(page, uniqueEmail())
  const email = uniqueEmail()
  await page.context().clearCookies()
  await page.goto('/app/login?next=//evil.example/x')
  await page.getByRole('button', { name: '가입하기' }).click()
  await page.getByLabel('이름').fill('테스트')
  await page.getByLabel('이메일').fill(email)
  await page.getByLabel('비밀번호').fill('password-1234')
  await page.getByRole('button', { name: '가입하기' }).click()
  await expect(page).toHaveURL('/app')
})

test('BASE 회원 통계는 이메일을 인증한 관리자만 본다', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/app\/login\?next=/)

  await signUp(page, uniqueEmail())
  expect((await page.goto('/admin'))!.status()).toBe(404)

  await page.context().clearCookies()
  await sql`DELETE FROM "user" WHERE email = 'admin@example.com'`
  await signUp(page, 'admin@example.com')
  expect((await page.goto('/admin'))!.status()).toBe(404) // 아직 인증 전
  await sql`UPDATE "user" SET "emailVerified" = true WHERE email = 'admin@example.com'`
  expect((await page.goto('/admin'))!.status()).toBe(200)
  await expect(page.getByRole('heading', { name: '회원 통계' })).toBeVisible()
})

test.describe('유럽 방문자', () => {
  test.use({ timezoneId: 'Europe/Berlin' })
  test('BASE 동의하기 전에는 Google 로 아무것도 보내지 않는다', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: '쿠키 동의' })).toBeVisible()
    expect(gaRequests.get(page)).toEqual([])
    await page.getByRole('button', { name: '거부' }).click()
    await page.reload()
    await expect(page.getByRole('region', { name: '쿠키 동의' })).toBeHidden()
    expect(gaRequests.get(page)).toEqual([])

    await page.goto('/privacy')
    await page.getByLabel('방문 통계 수집에 동의').check()
    await expect.poll(() => gaRequests.get(page)!.length).toBe(1)
  })
})

test.describe('한국 방문자', () => {
  test.use({ timezoneId: 'Asia/Seoul' })
  test('BASE 동의 창 없이 방문 통계를 모은다', async ({ page }) => {
    await page.goto('/')
    await expect.poll(() => gaRequests.get(page)!.length).toBe(1)
    await expect(page.getByRole('region', { name: '쿠키 동의' })).toBeHidden()
  })
})
