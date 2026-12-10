#!/usr/bin/env bash
# 운영(또는 stage) 배포. /release 가 사람의 최종 확인 후 실행한다.
# .env.<환경> 은 이 스크립트가 직접 읽는다. 값은 출력하지 않는다.
# 사용: scripts/release.sh [--env prod|stage] <db|web|ios|android|desktop>...
set -euo pipefail

ENV=prod
if [[ "${1:-}" == "--env" ]]; then ENV="$2"; shift 2; fi
TARGETS=("$@")
# 저장소 구성 (PROCESS.md §3): 웹은 루트의 vite.config.ts, 앱은 루트(앱만) 또는 mobile/(웹과 앱)의 eas.json
HAS_WEB=$([[ -f vite.config.ts ]] && echo 1 || echo 0)
APP_DIR=$([[ -f mobile/eas.json ]] && echo mobile || echo .)
HAS_APP=$([[ -f "$APP_DIR/eas.json" ]] && echo 1 || echo 0)
# 대상을 주지 않으면 저장소에 있는 것만: db + 웹 + 앱(ios android)
if [[ ${#TARGETS[@]} -eq 0 ]]; then
  TARGETS=(db)
  [[ $HAS_WEB == 1 ]] && TARGETS+=(web)
  [[ $HAS_APP == 1 ]] && TARGETS+=(ios android)
fi
has() { local t; for t in "${TARGETS[@]}"; do [[ "$t" == "$1" ]] && return 0; done; return 1; }

BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [[ "$ENV" == prod && "$BRANCH" != main ]]; then echo "✗ prod 배포는 main 에서만 합니다 (현재: $BRANCH)"; exit 1; fi
if [[ -n "$(git status --porcelain)" ]]; then echo "✗ 작업 트리가 깨끗하지 않습니다"; exit 1; fi

node scripts/env-check.mjs "$ENV" >/dev/null 2>&1 || { node scripts/env-check.mjs "$ENV" 2>&1 | grep "✗"; exit 1; }
set -a; # shellcheck disable=SC1090
source ".env.$ENV"; set +a

step() { echo; echo "▶ $*"; }


if has db; then
  step "DB migration ($ENV)"
  supabase link --project-ref "$SUPABASE_PROJECT_REF" --password "$SUPABASE_DB_PASSWORD" >/dev/null
  supabase db push --password "$SUPABASE_DB_PASSWORD"
fi

if has web; then
  step "웹 빌드와 배포 ($ENV)"
  rm -rf dist
  if [[ $HAS_WEB == 1 ]]; then npx vite build; else npx expo export -p web; fi
  PAGES_BRANCH=$([[ "$ENV" == prod ]] && echo main || echo "$ENV")
  npx wrangler pages deploy dist --project-name "$CLOUDFLARE_PAGES_PROJECT" --branch "$PAGES_BRANCH" --commit-dirty=false
fi

APP_PLATFORMS=()
has ios && APP_PLATFORMS+=(ios)
has android && APP_PLATFORMS+=(android)
if [[ ${#APP_PLATFORMS[@]} -gt 0 ]]; then
  PROFILE=$([[ "$ENV" == prod ]] && echo production || echo preview)
  PLATFORM=$([[ ${#APP_PLATFORMS[@]} -eq 2 ]] && echo all || echo "${APP_PLATFORMS[0]}")
  # EAS 클라우드 빌드는 이 셸의 환경변수도, gitignore 된 .env.* 도 받지 않는다(Expo 서버에 있는 값만 씀).
  # 앱 번들에 들어갈 공개값(EXPO_PUBLIC_*)만 EAS 환경변수(plaintext)로 올린다. 비밀값은 올리지 않는다.
  # EXPO_PUBLIC_APP_ENV 는 eas.json 의 build profile env 가 정하므로 올리지 않는다.
  EAS_ENV=$PROFILE # eas.json 의 build profile "environment" 와 같다 (production | preview)
  step "EAS 환경변수에 공개값 반영 ($EAS_ENV)"
  for name in $(grep -oE '^EXPO_PUBLIC_[A-Z0-9_]+' .env.example | sort -u); do
    [[ "$name" == EXPO_PUBLIC_APP_ENV ]] && continue
    if [[ -z "${!name:-}" ]]; then echo "✗ $name 이 .env.$ENV 에 비어 있습니다"; exit 1; fi
    (cd "$APP_DIR" && npx eas-cli env:set --environment "$EAS_ENV" --name "$name" --value "${!name}" --visibility plaintext --non-interactive >/dev/null)
    echo "  ✓ $name"
  done

  step "EAS 빌드 ($PROFILE, $PLATFORM)$([[ "$ENV" == prod ]] && echo ' + 심사 제출')"
  if [[ "$ENV" == prod ]]; then
    (cd "$APP_DIR" && npx eas-cli build --platform "$PLATFORM" --profile "$PROFILE" --non-interactive --auto-submit)
  else
    (cd "$APP_DIR" && npx eas-cli build --platform "$PLATFORM" --profile "$PROFILE" --non-interactive)
  fi
fi

if has desktop; then
  if [[ ! -d src-tauri ]]; then echo "✗ 데스크톱 모듈이 없습니다 (/add-desktop)"; exit 1; fi
  step "데스크톱 빌드"
  npm run desktop:build
  TAG=$(git describe --tags --exact-match 2>/dev/null || true)
  [[ -n "$TAG" ]] && gh release create "$TAG" --title "$TAG" --notes-from-tag 2>/dev/null || true
  [[ -n "$TAG" ]] && gh release upload "$TAG" src-tauri/target/release/bundle/*/* --clobber
fi

echo; echo "✓ 배포 완료: ${TARGETS[*]} ($ENV)"
