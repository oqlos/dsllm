#!/bin/sh
set -eu
rm -f /run/dsllm34-fees.sock /run/worker.pid
php -n sorust/verify.php
export SW34_QEMU_ONLY=1
exec php tests/sorust-activation.php
