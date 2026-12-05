# API 명세

> **상태 :** 초안 · **갱신 :** {YYYY-MM-DD}


> **작성 가이드** 전체 명세는 Swagger(springdoc-openapi)를 정본으로 둡니다. 이 문서에는 공통 규칙, 엔드포인트 요약표, 핵심 API 몇 개의 요청·응답만 씁니다. 손으로 쓴 전체 명세는 코드가 바뀔 때 어긋나기 쉽습니다.

## 1. 개요

- **Base URL :** `{/api/v1}`
- **인증 방식 :** {'인증: 필수'로 표시된 API는 `Authorization: Bearer <ACCESS_TOKEN>` 헤더 필요}
- **Swagger UI :** `{http://localhost:8080/swagger-ui}`

**공통 응답 형식**

```json
{
  "code": 200,
  "message": "Success",
  "data": {}
}
```

**공통 에러 형식**

```json
{
  "type": "{about:blank}",
  "title": "{Bad Request}",
  "status": 400,
  "detail": "{에러 설명}"
}
```

---

## 2. 엔드포인트 요약

| 메서드 | 경로 | 설명 | 인증 |
|---|---|---|---|
| `{POST}` | `{/auth/signup}` | {회원가입} | {불필요} |
| `{GET}` | `{/posts/search}` | {게시글 검색} | {불필요} |

---

## 3. 핵심 API

> **작성 가이드** 성능 테스트 대상이거나 설계상 중요한 API만 자세히 씁니다.

### `{GET /posts/search}`

- **설명 :** {설명}
- **인증 :** {불필요}

**Request**

```http
GET /api/v1/posts/search?title={keyword}&category={id}&sort=latest
```

**Response (200 OK)**

```json
{
  "code": 200,
  "message": "Success",
  "data": []
}
```

**Response ({400 Bad Request})** {에러 조건}
