#!/bin/sh
set -eu
test "$(id -u)" = 10001
cd /opt/dsllm34
for n in 1 2 3 4 5 6 7 8 9 10; do
 if test -S /run/dsllm34-fees.sock && test -S /run/sw34-fpm.sock && php -n -r 'exit(@file_get_contents("http://127.0.0.1:8413/healthz") === false);'; then break; fi
 sleep 1
done
test -S /run/dsllm34-fees.sock
test -S /run/sw34-fpm.sock
php bin/console.php verify
if [ "$1" = fresh ];then
 php -v | head -1
 nginx -v 2>&1
 php -r '$models=json_decode(file_get_contents("http://127.0.0.1:18636/api/v1/models"),true,16,JSON_THROW_ON_ERROR); if(empty($models["data"]))exit(1); echo "MOCK36 PASS ".count($models["data"])." models\n";'
 php tests/sorust-web.php
 php tests/http.php
 php /qa/http-cycle.php
 php /gateway/e2e.php
 echo 'GATEWAY36 PASS'
 php /gateway/cohort.php
 echo 'COHORT36 PASS'
 php /qa/dsllm/jobs/e2e.php
 echo 'JOBS36 PASS'
 test "$(sh /lab/worker.sh --once)" = '{"status":"idle"}'
 echo 'WORKER36 PASS idle'
else
 php tests/http.php --recheck
 php /qa/http-cycle.php --recheck
 scan=$(php /gateway/monitor.php scan)
 echo "MONITOR36 $scan"
 test "$scan" = '{"ledgers":1,"orders":3,"unreadable":0,"open":0,"new":0,"queued":0}'
 test "$(php /gateway/monitor.php open)" = '[]'
 test "$(php /gateway/monitor.php pending)" = '[]'
 echo 'MONITOR36 PASS'
 php /lab/isolation.php
 php /lab/load.php
fi
php bin/console.php verify
