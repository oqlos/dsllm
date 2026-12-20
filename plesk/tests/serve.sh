#!/usr/bin/env bash
# Development only. Run php-fpm behind nginx on Plesk.
set -eu
cd "$(dirname "$0")/.."
export SW_DATA="${SW_DATA:-$PWD/var}"
export SW_PROFILE=demo
export SW_WDROZENIA_URL=http://127.0.0.1:8411
export SW_APPLICATION_URL=http://127.0.0.1:8412
export SW_SZYBKAWYCENA_URL=http://127.0.0.1:8413
export SW_PERSONAUTH_URL=http://127.0.0.1:8414
php bin/console.php init
pids=()
stop34(){ for p in "${pids[@]}";do kill "$p" 2>/dev/null || true;done;wait || true; }
trap stop34 EXIT
trap 'exit 1' INT TERM
for port in 8411 8412 8413 8414; do
    php -d memory_limit=512M -d post_max_size=40M -S 127.0.0.1:"$port" -t public public/index.php &
    pids+=("$!")
done
wait -n
exit 1
