#!/bin/sh
set -eu
mkdir -p "$SW_DATA/sessions"
chmod 0700 "$SW_DATA" "$SW_DATA/sessions"
chown 10001:10001 "$SW_DATA" "$SW_DATA/sessions"
cp infra/dsllm34.pool.conf /tmp/lab-pool.conf
cat >>/tmp/lab-pool.conf <<'INI'

env[OQLLM_MODE] = mock
env[OQLLM_MOCK_BASE] = http://127.0.0.1:18636/api/v1
INI
cat >/tmp/fpm.conf <<'FPM'
[global]
pid = /tmp/fpm.pid
daemonize = no
error_log = /tmp/fpm.log
include = /tmp/lab-pool.conf
FPM
exec php-fpm -F -y /tmp/fpm.conf
