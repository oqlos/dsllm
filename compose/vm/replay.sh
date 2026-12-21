#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${KERNEL:?Set KERNEL to a Debian x86-64 kernel}"
: "${QEMU:=qemu-system-x86_64}"
: "${QEMU_FIRMWARE:=/usr/share/qemu}"
: "${BIOS:=/usr/share/seabios/bios-256k.bin}"
T=$(mktemp -d)
trap 'rm -rf -- "$T"' EXIT
python3 build.py "$T"
timeout 850 "$QEMU" -accel tcg -m 1536 -smp 1 -cpu max -nodefaults -display none -nic none \
    -bios "$BIOS" -L "$QEMU_FIRMWARE" -serial stdio -monitor none -no-reboot \
    -kernel "$KERNEL" -initrd "$T/guest.cpio" \
    -append 'console=ttyS0,115200 rdinit=/init quiet panic=1 random.trust_cpu=on' \
    2>&1 |stdbuf -oL tr -d '\r'|tee "$T/serial"
grep -q '^COMPOSE36_GUEST=0$' "$T/serial"
grep -q '^COMPOSE36 PASS' "$T/serial"
