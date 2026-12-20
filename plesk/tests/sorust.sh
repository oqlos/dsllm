#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
php -n sorust/verify.php
d=$(mktemp -d)
pid=
cleanup() {
    if test -n "$pid"; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
    rm -rf -- "$d"
}
trap cleanup EXIT
export DSLLM_SORUST_SOCKET="$d/fees.sock"
sorust/component/_bin/dsllm34-fees --socket "$DSLLM_SORUST_SOCKET" &
pid=$!
i=0
while ! test -S "$DSLLM_SORUST_SOCKET"; do
    i=$((i+1)); test "$i" -lt 50 || exit 1; sleep 0.1
done
php -n tests/sorust-check.php
