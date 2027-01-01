// 표본이 30명보다 적으면 퍼센트가 오해를 부르므로 사람 수로만 보여 준다
export function formatRate(part: number, total: number) {
  if (total === 0) return '아직 없음'
  const counts = `${total}명 중 ${part}명`
  return total < 30 ? counts : `${Math.round((part / total) * 100)}% (${counts})`
}
