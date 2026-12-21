#!/bin/sh
set -eu
cd "$(dirname "$0")"
compose(){
    docker compose -p dsllm36dev -f compose.yaml -f dev.yaml "$@"
}
console(){
    compose exec -T -u 10001:10001 php php "$@"
}
case "${1:-}" in
  start)
    test ! -e ../plesk/config/local.php || { echo "Użyj czystej kopii testowej." >&2; exit 2; }
    test -x ../plesk/sorust/component/_bin/dsllm34-fees || { echo "Brak wykonywalnego workera Sorust." >&2; exit 2; }
    docker image inspect dsllm/php36:lab >/dev/null 2>&1 || docker build --platform linux/amd64 -t dsllm/php36:lab .
    compose up -d --no-build --pull never
    n=0
    until console -r '$v=json_decode((string)@file_get_contents("http://127.0.0.1:8413/healthz"),true); exit(empty($v["ok"])||($v["fees"]??"")!=="sorust");'; do
      n=$((n+1))
      if [ "$n" -gt 30 ];then compose ps; exit 1;fi
      sleep 1
    done
    echo 'Otwórz http://127.0.0.1:8413/projekt/kuchnie-poznan'
    echo 'Kod demo wyświetlisz prywatnie poleceniem sh dev.sh code'
    ;;
  code) console bin/console.php code ;;
  tick) console bin/worker36.php --once ;;
  pause) compose stop worker ;;
  resume) compose start worker ;;
  logs) compose logs --tail=20 worker ;;
  status) compose ps ;;
  stop) compose down ;;
  *) echo 'sh dev.sh start | code | status | logs | pause | tick | resume | stop' >&2; exit 2 ;;
esac

