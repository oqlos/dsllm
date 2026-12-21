#!/bin/sh
set -eu
test "$(id -u)" = 10001
test "$SW_PROFILE" = demo
test "$OQLLM_MODE" = mock
trap 'exit 0' TERM INT
while [ ! -S /run/sw34-fpm.sock ] || [ ! -f "$SW_DATA/.initialized" ]; do sleep 1;done
while :; do
    result=$(php bin/worker36.php --once)
    if [ "${1:-}" = --once ];then echo "$result"; exit 0;fi
    if [ "$result" != '{"status":"idle"}' ];then echo "$result";fi
    sleep 2
done

