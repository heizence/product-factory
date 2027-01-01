import { expect, test } from 'vitest'
import { formatRate } from './format'

test('표본이 적으면 퍼센트를 쓰지 않는다', () => {
  expect(formatRate(0, 0)).toBe('아직 없음')
  expect(formatRate(3, 12)).toBe('12명 중 3명')
  expect(formatRate(10, 40)).toBe('25% (40명 중 10명)')
})
