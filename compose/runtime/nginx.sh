#!/bin/sh
set -eu
mkdir -p /tmp/nginx
if test "${LOOPBACK_PUBLISH:-0}" = 1;then
 sed 's/listen 127.0.0.1:/listen 0.0.0.0:/g' infra/dsllm34.nginx.conf >/tmp/app.conf
else
 cp infra/dsllm34.nginx.conf /tmp/app.conf
fi
cat >/tmp/nginx.conf <<'NGINX'
user www-data;
worker_processes 1;
error_log stderr error;
pid /tmp/nginx.pid;
events { worker_connections 512; }
http {
  client_body_temp_path /tmp/nginx/client;
  fastcgi_temp_path /tmp/nginx/fastcgi;
  proxy_temp_path /tmp/nginx/proxy;
  scgi_temp_path /tmp/nginx/scgi;
  uwsgi_temp_path /tmp/nginx/uwsgi;
  include /tmp/app.conf;
}
NGINX
exec nginx -p /tmp -e stderr -c /tmp/nginx.conf -g 'daemon off;'
