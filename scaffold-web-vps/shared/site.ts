// 서비스 이름과 소개. 공개 페이지의 제목, 개인정보처리방침, 메일이 이 값을 쓴다.
// contactEmail 이 비어 있으면 릴리스가 막힌다(scripts/release.sh).
export const site = {
  name: '{제품 이름}',
  description: '{한 줄 소개}',
  operator: '{운영자 이름}',
  contactEmail: '',
  lang: 'ko',
}

// 통계의 하루 기준
export const TIME_ZONE = 'Asia/Seoul'
