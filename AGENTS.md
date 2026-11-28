# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- The release tags are pinned twice on purpose (Dockerfile `ARG` defaults +
  `buildArgs` in `startos/manifest/index.ts`); a bump must change both. See
  `UPDATING.md`.
- `standalone/` mirrors jam-docker's `standalone-ng` image: the s6 `tor`,
  `tor-ready`, `jmwalletd-svc`, and `obwatcher` services come from upstream
  joinmarket-ng (`jmwalletd/rootfs/etc/s6-overlay`) via `COPY --from` at
  build time — the local `standalone/s6-overlay/` tree only adds nginx,
  logrotate, and the log consumers. Keep local service ids consistent with
  the upstream ones (`jmwalletd-svc`, `nginx-svc`), since nginx's
  `dependencies.d` references them.
- Builds run on a Podman host: `STARTOS_USE_PODMAN=1` is exported in the
  workspace; never invoke `docker buildx create`.
- `.npmrc` in this repo exists because the dependency set includes
  git-hosted and tarball-URL packages; don't remove it.
