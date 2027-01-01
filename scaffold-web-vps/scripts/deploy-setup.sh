#!/usr/bin/env bash
# 첫 배포 전에 한 번: 서버에 서비스를 등록하고 GitHub 에 배포 키를 넣는다. 다시 실행해도 안전하다.
# 사용: npm run deploy:setup
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/vps.sh

[[ "$SERVICE" =~ ^[a-z][a-z0-9-]{1,29}$ ]] || { echo "✗ package.json 의 name 을 영문 소문자, 숫자, - 로 정해 주세요: $SERVICE"; exit 1; }
ip=$(dig +short A "$SERVICE.$VPS_DOMAIN" @1.1.1.1 | tail -1)
[[ "$ip" == "$VPS_HOST" ]] || { echo "✗ DNS 가 서버를 가리키지 않습니다. Cloudflare DNS 에 A 레코드(프록시 끔)를 추가해 주세요: $SERVICE.$VPS_DOMAIN → 서버 IP"; exit 1; }

if vps "sudo test -d /srv/apps/$SERVICE" </dev/null; then
  echo "= 서버에 이미 등록됨"
else
  vps "sudo new-service $SERVICE $SERVICE.$VPS_DOMAIN" </dev/null >/dev/null
  echo "✓ 서버에 등록: DB, HTTPS 주소, 배포 키"
fi

# 배포 키는 화면에 보이지 않게 바로 GitHub 시크릿으로 넘기고 서버에서는 지운다
if vps "sudo test -f /srv/apps/$SERVICE/deploy_key" </dev/null; then
  vps "sudo cat /srv/apps/$SERVICE/deploy_key" </dev/null | gh secret set DEPLOY_KEY
  gh secret list | grep -q '^DEPLOY_KEY' || { echo "✗ GitHub 시크릿 저장 실패"; exit 1; }
  vps "sudo rm /srv/apps/$SERVICE/deploy_key" </dev/null
fi
gh variable set SERVICE --body "$SERVICE"
gh variable set VPS_HOST --body "$VPS_HOST"
gh variable set VPS_HOST_KEY --body "$VPS_HOST_KEY"
echo; echo "✓ 준비 완료. main 에 합쳐지면 $SERVICE_URL 로 배포됩니다."
