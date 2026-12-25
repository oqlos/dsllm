#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
base="$(mktemp -d)"
export SW_DATA="$base" SW_PROFILE=demo OQLLM_MODE=mock OQLLM_MOCK_BASE=http://127.0.0.1:18636/api/v1
unset OQLLM_TEST_FAULT OQLLM_POLICY_FILE SW_SZYBKAWYCENA_URL SW_PERSONAUTH_URL
touch "$base/.jobs36-test"
workers=()
cleanup(){
    for pid in "${workers[@]}"; do kill "$pid" 2>/dev/null || true; done
    wait || true
    if [[ -f "$base/.jobs36-test" ]]; then rm -rf -- "$base"; fi
}
trap cleanup EXIT
php -S 127.0.0.1:18636 mock-pause.php >"$base/mock.log" 2>&1 &
workers+=("$!")
for port in 8413 8414; do
    php -d post_max_size=16M -S "127.0.0.1:$port" ../plesk/public/index.php >"$base/$port.log" 2>&1 &
    workers+=("$!")
done
sleep 0.4
for pid in "${workers[@]}"; do kill -0 "$pid"; done
case "${1:-check}" in
  check) script=check.php ;;
  load) script=load.php ;;
  frames) script=frames.php ;;
  *) exit 2 ;;
esac
php "$script" || { tail -n 16 "$base"/*.log; exit 1; }
