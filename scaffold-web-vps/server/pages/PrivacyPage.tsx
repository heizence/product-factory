import type { ReactNode } from 'react'
import { site } from '../../shared/site'
import { config, publicConfig } from '../config'
import { PublicPage } from './Layout'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-6">
    <h2 className="text-lg font-bold">{title}</h2>
    <div className="mt-2 space-y-2">{children}</div>
  </section>
)

// 초안이다. 제품이 모으는 정보가 늘면 함께 고치고, 공개 전에 사람이 내용을 확인한다.
export function PrivacyPage() {
  return (
    <PublicPage title={`개인정보처리방침 - ${site.name}`} path="/privacy">
      <h1 className="text-2xl font-bold">개인정보처리방침</h1>
      <Section title="모으는 정보">
        <p>가입할 때: 이메일, 이름, 비밀번호(암호화해 저장){config.google && ', Google 계정의 이메일·이름·프로필 사진'}</p>
        <p>이용할 때: 접속 IP, 브라우저 종류, 로그인 기록, 이용한 날짜</p>
      </Section>
      <Section title="쓰는 목적과 보관 기간">
        <p>로그인, 서비스 제공, 부정 이용 방지, 이용 통계에 씁니다.</p>
        <p>삭제를 요청하면 지웁니다. 백업에 남은 정보는 30일 안에 지워집니다.</p>
      </Section>
      <Section title="정보를 처리하는 회사">
        <p>Hostinger(서버, 미국), Cloudflare(백업 보관)</p>
        {config.resendKey && <p>Resend(메일 발송, 미국)</p>}
        {config.sentryDsn && <p>Sentry(오류 기록)</p>}
        {publicConfig.gaId && <p>Google(방문 통계, 미국)</p>}
      </Section>
      {publicConfig.gaId && (
        <Section title="쿠키와 방문 통계">
          <p>
            Google Analytics로 방문한 페이지, 유입 경로, 대략적인 지역을 모읍니다. 유럽에서 접속하면 동의한 뒤에만
            모읍니다.
          </p>
          <div id="consent-settings" />
        </Section>
      )}
      <Section title="문의와 삭제 요청">
        <p>
          {site.operator} {site.contactEmail && <a className="underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}
        </p>
      </Section>
    </PublicPage>
  )
}
