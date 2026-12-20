#!/bin/sh
# A disposable, non-networked Linux guest. No disk, image registry or containers.
set -eu
cd "$(dirname "$0")/.."
: "${KERNEL:?Set KERNEL to an x86_64 kernel with initramfs support}"
: "${QEMU:=qemu-system-x86_64}"
: "${PHP_CLI:=php}"
: "${PHP_FPM:=php-fpm8.4}"
: "${NGINX:=nginx}"
: "${BUSYBOX:=busybox}"
d=$(mktemp -d)
trap 'rm -rf -- "$d"' EXIT
"$PHP_CLI" -n tests/sorust-image.php "$d/guest.cpio" "$(command -v "$PHP_CLI")" \
    "$(command -v "$PHP_FPM")" "$(command -v "$NGINX")" "$(command -v "$BUSYBOX")"
timeout 280 "$QEMU" -accel tcg -m 256 -smp 1 -cpu max -nodefaults -display none \
   -serial stdio -monitor none -nic none -no-reboot -kernel "$KERNEL" \
   -initrd "$d/guest.cpio" -append 'console=ttyS0,115200 rdinit=/init quiet panic=1 random.trust_cpu=on' \
   >"$d/serial" 2>&1 || { cat "$d/serial"; exit 1; }
tr -d '\r' <"$d/serial"
for marker in 'NO_DOCKER_NO_PYTHON OK' 'FD3_WORKER_UID_10002 PASS' 'sorust PASS' 'COMMERCE34 PASS' 'MODULES34 PASS' 'NGINX_FPM_SORUST_UP' 'WEB34 PASS' 'HTTP34 PASS' 'RESTART34 PASS' 'HARNESS34 PASS' 'GUEST_STATUS=0'; do
    grep -Fq "$marker" "$d/serial" || { echo "Missing marker $marker" >&2; exit 1; }
done
