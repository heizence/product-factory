// 서버가 페이지에 실어 보내는 공개값. 비밀값을 넣지 않는다.
export type PublicConfig = {
  gaId: string | null
  sentryDsn: string | null
  googleLogin: boolean
}
