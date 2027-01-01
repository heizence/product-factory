#!/usr/bin/env bash
# 운영 배포 확인. /release 가 쓴다.
#   scripts/release.sh check   main 에 합치기 전: 빠진 설정이 없는지 (값은 보지 않음)
#   scripts/release.sh wait    main 에 합친 뒤: GitHub Actions 배포가 끝나고 사이트가 뜨는지
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/vps.sh

case "${1:-}" in
  check)
    bad=0
    vps "sudo test -d /srv/apps/$SERVICE" </dev/null || { echo "✗ 서버에 등록되지 않음 → npm run deploy:setup"; exit 1; }
    [[ "$(gh variable get SERVICE 2>/dev/null)" == "$SERVICE" ]] || { echo "✗ GitHub 배포 설정 없음 → npm run deploy:setup"; bad=1; }
    names=$(vps_env_names)
    while read -r n; do
      grep -qx "$n" <<<"$names" && echo "✓ $n" || { echo "✗ $n"; bad=1; }
    done < <(awk '/^# \[[a-z,]*prod/{p=1;next} /^[A-Z_]+=/{if(p){sub(/=.*/,"");print} p=0} /^#/{p=0}' .env.example)
    while read -r n; do
      grep -qx "$n" <<<"$names" && echo "✓ $n" || echo "- $n 비어 있음 (그 기능은 꺼짐)"
    done < <(awk '/^# \[/{p=1;next} /^[A-Z_]+=/{if(!p){sub(/=.*/,"");print} p=0}' .env.example)
    if grep -qE "contactEmail: ''|: '\{" shared/site.ts; then
      echo "✗ shared/site.ts 에 채우지 않은 값이 있음 (공개 페이지에 그대로 나옴)"; bad=1
    fi
    exit $bad ;;
  wait)
    [[ "$(git rev-parse --abbrev-ref HEAD)" == main ]] || { echo "✗ main 에서 실행해 주세요"; exit 1; }
    sha=$(git rev-parse HEAD); id=
    for _ in {1..12}; do
      id=$(gh run list --workflow deploy.yml --commit "$sha" -L1 --json databaseId -q '.[0].databaseId // empty')
      [[ -n "$id" ]] && break; sleep 5
    done
    [[ -n "$id" ]] || { echo "✗ 이 커밋의 배포가 시작되지 않았습니다 ($sha)"; exit 1; }
    gh run watch "$id" --exit-status --interval 10 >/dev/null || { gh run view "$id" --log-failed | tail -40; echo "✗ 배포 실패. 사이트는 이전 버전으로 돌아가 있습니다."; exit 1; }
    code=$(curl -s -o /dev/null -m 15 -w '%{http_code}' "$SERVICE_URL/")
    [[ "$code" == 200 ]] || { echo "✗ $SERVICE_URL 응답 $code"; exit 1; }
    echo "✓ 배포 완료: $SERVICE_URL" ;;
  *) echo "사용: scripts/release.sh <check|wait>"; exit 2 ;;
esac
