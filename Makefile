ARCHES := x86_64 aarch64
# overrides to s9pk.mk must precede the include statement
include node_modules/@start9labs/start-sdk/s9pk.mk

# `start-cli s9pk list-ingredients` misses the standalone/ COPY sources, so a
# change there would silently repack the previous build — add them explicitly.
INGREDIENTS += $(shell find standalone -type f)
