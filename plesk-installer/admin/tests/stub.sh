#!/bin/sh
# Local Plesk CLI protocol double. Does not run Plesk.
set -eu
d=$1
shift
test -f "$d/isolated-test"
test "$1" = bin
case "$4" in
  wd.test|app.test|shop.test|auth.test) ;;
  *) exit 49 ;;
esac
site=$4
printf '%s\n' "$*" >>"$d/history"
if [ "$2" = site ] && [ "$3" = --info ] && [ "$#" = 4 ];then
    if [ -f "$d/reject-info-$site" ];then echo 'Do not leak this string' >&2;exit 8;fi
    printf 'Domain name: %s\n' "$site"
    printf 'FTP Password: Do not leak this string\n'
    printf '%s: %s\n' '--WWW-Root--' "$(cat "$d/$site")"
    if [ -f "$d/ambiguous-$site" ];then printf 'Document root: /untrusted\n';fi
    exit 0
fi
if [ "$2" = domain ] && [ "$3" = -u ] && [ "$5" = -www-root ] && [ "$#" = 6 ];then
    case "$6" in
      dsllm/current/public|"$site"-home) ;;
      *) exit 48 ;;
    esac
    if [ -f "$d/ignore-$site" ];then exit 0;fi
    if [ -f "$d/cannot-restore-$site" ] && [ "$6" != dsllm/current/public ];then exit 4;fi
    printf '%s/%s\n' "$d/domains/host.test" "$6" > "$d/$site"
    if [ -f "$d/reject-after-$site" ] && [ "$6" = dsllm/current/public ];then exit 3;fi
    exit 0
fi
exit 9
