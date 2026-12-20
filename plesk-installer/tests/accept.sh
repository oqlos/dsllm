#!/usr/bin/env bash
# End-to-end test of a fresh release on loopback. Never targets an existing subscription.
set -euo pipefail
umask 077
here=$(cd "$(dirname "$0")/.." && pwd -P)
tmp=$(mktemp -d)
app="$tmp/dsllm"
release="$app/current"
deploy(){ php -d memory_limit=512M "$here/install.php" "$1" "--target=$app" "${@:2}"; }
unset SW_SITE SW_DATA SW_PROFILE SW_CODE SW_ACCOUNTING SW_VERIFY_DNS SW_IDCARD DSLLM_SORUST_SOCKET SW_WDROZENIA_URL SW_APPLICATION_URL SW_SZYBKAWYCENA_URL SW_PERSONAUTH_URL
pids=()
stop(){
 for p in "${pids[@]}";do kill "$p" 2>/dev/null || true;done
 for p in "${pids[@]}";do wait "$p" || true;done
 pids=()
}
cleanup(){ stop;rm -rf -- "$tmp"; }
trap cleanup EXIT
refuse(){
 local what=$1;shift
 if "$@" >"$tmp/error.log" 2>&1;then echo "FAIL $what" >&2;exit 1;fi
 echo "PASS reject $what"
}
serve(){
 for port in 8411 8412 8413 8414;do
   php -d memory_limit=512M -d post_max_size=40M -S 127.0.0.1:"$port" -t "$release/public" "$release/public/index.php" >"$tmp/$port.log" 2>&1 &
   pids+=("$!")
 done
 sleep 0.6
 for p in "${pids[@]}";do kill -0 "$p";done
 deploy probe
 php -d memory_limit=512M "$here/verify-web.php" --target="$app"
}
refuse duplicate-origins deploy plan --domains=a.test,b.test,c.test,c.test
refuse public-dns deploy plan --domains=a.example.org,b.test,c.test,d.test
refuse www-root php "$here/install.php" plan --target="$tmp/httpdocs/app" --local
refuse override env SW_DATA="$tmp/other" php "$here/install.php" plan --target="$app" --local
deploy plan --local
test ! -e "$app"
deploy apply --local
a=$(readlink "$release")
key=$(sha256sum "$app/shared/var/.volume")
deploy apply --local
test "$a" = "$(readlink "$release")"
test ! -e "$app/previous"
echo 'PASS plan without changes, idempotent install, local PHP'
serve
php "$release/tests/http.php"
stop
refuse broken-socket deploy apply --local --socket="$tmp/no-service.sock"
test "$a" = "$(readlink "$release")"
deploy apply --domains=wdrozenie.test,application.test,sklep.test,login.test
test "$a" != "$(readlink "$release")"
test "$a" = "$(readlink "$app/previous")"
deploy rollback
test "$a" = "$(readlink "$release")"
test "$key" = "$(sha256sum "$app/shared/var/.volume")"
echo 'PASS configuration change, rollback, same data key'
serve
php "$release/tests/http.php" --recheck
stop
# Restore a private offline copy without restoring any previous browser sessions.
store="$app/shared/var"
mkdir -m 700 "$tmp/recovery"
cp -a -- "$store" "$tmp/recovery/var"
mv -- "$tmp/recovery/var/sessions" "$tmp/old-sessions"
record=$(find "$store" -name '*.svgdoc.svg' -type f -print -quit)
test -n "$record"
printf 'damaged test document' >"$record"
refuse damaged-document deploy status
mv -- "$store" "$tmp/damaged"
mv -- "$tmp/recovery/var" "$store"
deploy status
test -d "$store/sessions"
test "$key" = "$(sha256sum "$store/.volume")"
serve
php "$release/tests/http.php" --recheck
stop
echo 'PASS offline recovery of 4 orders, same volume key, fresh sessions'
deploy status
printf 'changed' >>"$app/previous/public/index.php"
refuse altered-release deploy rollback
test "$a" = "$(readlink "$release")"
ln -s "$tmp" "$app/previous/wrong"
refuse symlink-target php "$here/install.php" apply --target="$app/previous/wrong" --local
touch "$release/public/testfile"
refuse extra-public-file deploy status
rm "$release/public/testfile"
mv "$app/shared/var/.volume" "$tmp/recover"
refuse missing-volume deploy apply --local
test ! -e "$app/shared/var/.volume"
mv "$tmp/recover" "$app/shared/var/.volume"
deploy status
echo 'INSTALLER35 PASS'

