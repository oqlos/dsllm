#!/bin/sh
# Disposable, local-only. This script never sends requests to a live provider.
set -eu
cd "$(dirname "$0")"
umask 077
dir=$(mktemp -d)
pid=
cleanup() {
  if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
  rm -rf -- "$dir"
}
trap cleanup EXIT
trap 'exit 1' INT TERM
export SW_DATA="$dir/state"
export OQLLM_MODE=mock
export OQLLM_API_KEY_FILE= OQLLM_BASE_URL= OQLLM_POLICY_FILE=
unset OQLLM_TEST_FAULT PHP_CLI_SERVER_WORKERS
touch "$dir/.disposable-gateway"
port=$(php -r '$s=stream_socket_server("tcp://127.0.0.1:0",$errno,$errstr);echo explode(":",stream_socket_get_name($s,false))[1];')
export OQLLM_MOCK_BASE="http://127.0.0.1:$port/api/v1"
php -S "127.0.0.1:$port" mock.php >"$dir/server.log" 2>&1 &
pid=$!
php -r 'for($i=0;$i<100;$i++){
  if($s=@fsockopen("127.0.0.1",(int)$argv[1],$errno,$errstr,0.2)){fclose($s);exit(0);}
  usleep(30000);
} exit(1);' "$port"
kill -0 "$pid"
php tests.php
if grep -E 'Fatal error|Warning|Deprecated|Notice' "$dir/server.log"; then exit 1; fi
