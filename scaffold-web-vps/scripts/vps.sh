#!/usr/bin/env bash
# 서버 접속 정보를 읽는다. 다른 스크립트가 source 로 불러 쓴다.
# 접속 정보는 저장소가 아니라 이 Mac 의 ~/.product-factory/vps.env 에 둔다(모든 제품이 함께 씀).
#   VPS_HOST=서버 IP   VPS_USER=deploy   VPS_SSH_KEY=개인 키 경로
#   VPS_HOST_KEY="ssh-ed25519 AAAA..."   VPS_DOMAIN=example.com
VPS_CONFIG="$HOME/.product-factory/vps.env"
[[ -f "$VPS_CONFIG" ]] || { echo "✗ $VPS_CONFIG 이 없습니다. scripts/vps.sh 의 설명대로 만들어 주세요." >&2; exit 1; }
# shellcheck disable=SC1090
source "$VPS_CONFIG"
: "${VPS_HOST:?}" "${VPS_USER:?}" "${VPS_SSH_KEY:?}" "${VPS_HOST_KEY:?}" "${VPS_DOMAIN:?}"
VPS_SSH_KEY="${VPS_SSH_KEY/#\~/$HOME}"
SERVICE=$(node -p 'require("./package.json").name')
SERVICE_URL="https://$SERVICE.$VPS_DOMAIN"
vps() { ssh -i "$VPS_SSH_KEY" -o IdentitiesOnly=yes -o BatchMode=yes "$VPS_USER@$VPS_HOST" "$@"; }
# 서버에 값이 들어 있는 변수 이름만 (값은 가져오지 않음)
vps_env_names() { vps "sudo grep -oE '^[A-Z_]+=.' /srv/apps/$SERVICE/.env" </dev/null | cut -d= -f1; }
