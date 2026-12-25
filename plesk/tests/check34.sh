#!/usr/bin/env bash
# Run in a separate clean unpacked release, never a customer's volume.
set -euo pipefail
cd "$(dirname "$0")/.."
if test -f config/local.php; then echo 'Użyj czystej kopii bez config/local.php.' >&2; exit 1;fi
export SW_PROFILE=demo SW_VERIFY_DNS=0
export SW_WDROZENIA_URL=http://127.0.0.1:8411 SW_APPLICATION_URL=http://127.0.0.1:8412 SW_SZYBKAWYCENA_URL=http://127.0.0.1:8413 SW_PERSONAUTH_URL=http://127.0.0.1:8414
unset SW_CODE SW_EXPORT_DIR SW_SHOTS
run=$(mktemp -d)
export TMPDIR="$run"
export SW_DATA="$run/cli"
p=
stop34(){ if [[ -n "$p" ]];then kill "$p" 2>/dev/null||true; wait "$p"||true;p=;fi; }
cleanup34(){ stop34;rm -rf -- "$run"; }
trap cleanup34 EXIT
open34(){
 bash tests/serve.sh > "$run/server.log" 2>&1 & p=$!
 for i in {1..120}; do
   sleep .1
   kill -0 "$p" || return 1
   if php -r 'foreach(range(8411,8414) as $port) if(!($r=@file_get_contents("http://127.0.0.1:$port/healthz"))||empty(json_decode($r,true)["ok"]))exit(1);' ;then
     SW_CODE=$(php bin/console.php code);export SW_CODE
     return 0
   fi
 done
 echo 'Nie udało się uruchomić portali. Sprawdź PHP i porty 8411–8414.' >&2;return 1
}
for case34 in identity legacy commerce projects sales offer-studio studio34;do
 php -d memory_limit=512M "tests/$case34.php"
done
export SW_DATA="$run/orders";open34
php tests/http.php
stop34;open34
php tests/http.php --recheck
php bin/console.php verify
stop34
export SW_DATA="$run/terminal";open34
php tests/device.php
stop34
if [[ "$*" == "--browser" ]];then
 for case34 in checkout projects studio sales;do
   export SW_DATA="$run/$case34";open34
   node "tests/$case34-browser.cjs";stop34
 done
fi
echo 'PASS DSLLM PHP 34'
