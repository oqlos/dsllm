#!/bin/sh
# Linux amd64. No Cargo registry, Python, Docker or operating system changes.
set -eu
[ "$(uname -s):$(uname -m)" = Linux:x86_64 ] || exit 2
out=${1:-component-new}
test ! -e "$out" && test ! -L "$out" || { echo 'Wybierz nowy katalog docelowy.' >&2; exit 2; }
src=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
build=$(mktemp -d "$(dirname -- "$out")/.build34-XXXXXXXX")
trap 'rm -rf -- "$build"' EXIT
build=$(CDPATH= cd -- "$build" && pwd)
mkdir -p "$build/result/_bin"
(
    cd "$src"
    rustc --edition 2021 --test worker.rs -o "$build/tests"
    "$build/tests"
    rustc --edition 2021 -O -C strip=symbols --remap-path-prefix "$src=." \
        -o "$build/result/_bin/dsllm34-fees" worker.rs
)
version=$(rustc --version | cut -d ' ' -f 2)
php -n "$src/verify.php" "$build/result" --manifest "$version"
mv -T -- "$build/result" "$out"
