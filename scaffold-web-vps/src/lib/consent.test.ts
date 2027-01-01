import { expect, test } from 'vitest'
import { canCollect, needsConsent } from './consent'

test('유럽과 알 수 없는 지역은 동의를 받는다', () => {
  for (const tz of ['Europe/Berlin', 'Europe/London', 'Europe/Zurich', 'Atlantic/Reykjavik', 'Asia/Nicosia', 'UTC', undefined])
    expect(needsConsent(tz), String(tz)).toBe(true)
  for (const tz of ['Asia/Seoul', 'America/New_York', 'Asia/Tokyo']) expect(needsConsent(tz), tz).toBe(false)
})

test('고른 것이 지역보다 먼저다', () => {
  expect(canCollect('Europe/Berlin', null)).toBe(false)
  expect(canCollect('Europe/Berlin', 'granted')).toBe(true)
  expect(canCollect('Asia/Seoul', null)).toBe(true)
  expect(canCollect('Asia/Seoul', 'denied')).toBe(false)
})
