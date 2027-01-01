export type Consent = 'granted' | 'denied'

// 유럽(EEA, 영국, 스위스)은 동의한 뒤에만 방문 통계를 모은다. 시간대로 판단하며, 애매하면 묻는 쪽이다.
const EUROPE = /^(Europe\/|Atlantic\/(Azores|Canary|Faroe|Faeroe|Madeira|Reykjavik)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Arctic\/)/

export function needsConsent(timeZone: string | undefined) {
  return !timeZone || timeZone.startsWith('Etc/') || timeZone === 'UTC' || EUROPE.test(timeZone)
}

export function canCollect(timeZone: string | undefined, choice: Consent | null) {
  return choice ? choice === 'granted' : !needsConsent(timeZone)
}
