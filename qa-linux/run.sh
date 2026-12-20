#!/bin/sh
# Linux x86_64 disposable guest. Use trusted host ELF programs and a verified application build.
set -eu
qa=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
release="${1:-$qa/../plesk}"
installer=$(CDPATH= cd -- "${2:-$qa/../plesk-installer}" && pwd)
cd -- "$release"
: "${KERNEL:?Set KERNEL to an x86_64 bzImage with initramfs support}"
: "${QEMU:=qemu-system-x86_64}"
: "${PHP_CLI:=php}"
: "${PHP_FPM:=php-fpm8.4}"
: "${NGINX:=nginx}"
: "${BUSYBOX:=busybox}"
for dir in bin config infra public src resources sorust tests releases; do
    test -d "$dir" && ! test -L "$dir" || { echo "Invalid directory $dir"; exit 1; }
done
d=$(mktemp -d)
trap 'rm -rf -- "$d"' EXIT
"$PHP_CLI" -n "$qa/image.php" "$d/guest.cpio" "$(command -v "$PHP_CLI")" \
    "$(command -v "$PHP_FPM")" "$(command -v "$NGINX")" "$(command -v "$BUSYBOX")" "$installer"
timeout 450 "$QEMU" -accel tcg -m 512 -smp 1 -cpu max -nodefaults -display none \
   -serial stdio -monitor none -nic none -no-reboot -kernel "$KERNEL" \
   -initrd "$d/guest.cpio" -append 'console=ttyS0,115200 rdinit=/init quiet panic=1 random.trust_cpu=on' \
   >"$d/serial" 2>&1 || { cat "$d/serial"; exit 1; }
tr -d '\r' <"$d/serial"
for marker in 'NO_DOCKER_NO_PYTHON OK' 'FD3_WORKER_UID_10002 PASS' 'sorust PASS' 'COMMERCE34 PASS' 'MODULES34 PASS' 'STUDIO35 PASS' 'INSTALL35 PASS' 'HTTP_CYCLE35 PASS' 'PROBE35 PASS' 'RECHECK35 PASS' 'WORKER_RESTART35 PASS' 'NGINX_FPM_SORUST_UP' 'WEB34 PASS' 'HTTP34 PASS' 'RESTART34 PASS' 'TERMINAL35 PASS' 'DATA35 PASS' 'HARNESS34 PASS' 'GUEST_STATUS=0'; do
    grep -Fq "$marker" "$d/serial" || { echo "Missing marker $marker" >&2; exit 1; }
done
