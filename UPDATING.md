# Updating the upstream version

This package builds its image from two upstream repositories. Each is pinned
by a git tag in **two places that must change together**:

1. the `ARG JAM_REPO_REF` / `ARG JM_NG_REPO_REF` defaults in `Dockerfile`
2. the `buildArgs` in the image entry of `startos/manifest/index.ts`

## Determining the upstream version

- Backend (joinmarket-ng): the latest release tag of
  `joinmarket-ng/joinmarket-ng` —
  `gh release view -R joinmarket-ng/joinmarket-ng --json tagName -q .tagName`.
  Check that jam-docker's `standalone-ng` image already builds it before
  bumping past a version the standalone image supports.
- UI (JAM): the latest release tag of `joinmarket-webui/jam` —
  `gh release view -R joinmarket-webui/jam --json tagName -q .tagName`.

## Applying the bump

1. Edit `JM_NG_REPO_REF` (backend) and/or `JAM_REPO_REF` (UI) in
   `Dockerfile` **and** the matching `buildArgs` entry in
   `startos/manifest/index.ts`.
2. If the JAM build output directory changes (Vite emits `dist/`, legacy CRA
   emitted `build/`), revisit the `COPY --from=ui-builder` line in the
   `Dockerfile` runtime stage.
3. Build both arches (`make x86_64`, `make aarch64`) and set the new version
   with release notes in `startos/versions/current.ts`.
