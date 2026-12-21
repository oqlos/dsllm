#!/bin/sh
set -eu
cd "$(dirname "$0")"
project=dsllm36qa-$(date +%s)-$$
test ! -e ../plesk/config/local.php || { echo "Użyj czystej kopii testowej bez konfiguracji produkcyjnej." >&2; exit 2; }
test -x ../plesk/sorust/component/_bin/dsllm34-fees || { echo "Brak wykonywalnego workera Sorust." >&2; exit 2; }
compose(){
    docker compose --ansi never --progress plain -f compose.yaml -p "$project" "$@"
}
clean(){
    status=$?
    if test "$status" != 0;then compose logs --tail=15 || true;fi
    compose down -t 3 -v || exit 1
}
trap clean EXIT
trap 'exit 130' INT TERM
trap 'exit 129' HUP
compose up -d --no-build --pull never
compose ps
compose exec -T -u 10001:10001 php /bin/sh /lab/check.sh fresh
compose restart -t 4 php
compose exec -T -u 10001:10001 php /bin/sh /lab/check.sh again
echo 'COMPOSE36 PASS'
