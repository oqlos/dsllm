# Local amd64 test image. No application files or credentials in image layers.
FROM debian:trixie-slim AS build
RUN test "$(dpkg --print-architecture)" = amd64 \
    && apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
       php8.4-cli php8.4-fpm php8.4-mbstring php8.4-opcache nginx busybox-static python3 tzdata \
    && rm -rf /var/lib/apt/lists/*
COPY vm/build.py /work/compose/vm/build.py
RUN python3 /work/compose/vm/build.py /work/out --image \
    && mkdir /runtime && tar -C /runtime -xf /work/out/php36.tar

FROM scratch
COPY --from=build /runtime/ /

