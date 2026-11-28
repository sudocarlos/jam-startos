<p align="center">
  <img src="icon.svg" alt="JoinMarket NG Logo" width="21%">
</p>

# JoinMarket NG on StartOS

> Everything not listed in this document should behave the same as upstream
> JoinMarket NG. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

JoinMarket NG is a CoinJoin wallet and marketplace for Bitcoin: several users
combine their funds into one transaction with equal-amount outputs, so an
outside observer cannot tell which input paid which output. This package runs
the [joinmarket-ng](https://github.com/joinmarket-ng/joinmarket-ng) backend
together with the [JAM](https://github.com/joinmarket-webui/jam) web interface
in a single container, with Tor and an orderbook watcher under s6 supervision.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The image is built from this repository's `Dockerfile`, modeled on
[jam-docker's `standalone-ng`](https://github.com/joinmarket-webui/jam-docker)
image. It contains the JAM web UI, the joinmarket-ng Python venv (jmwalletd,
maker, taker, orderbook watcher), Tor, and nginx, all supervised by
s6-overlay. The entrypoint script generates jmwalletd's self-signed TLS
certificate, removes stale wallet lockfiles, and waits for Bitcoin RPC before
starting the supervised services.

Deviations from jam-docker's image: the GPG tag-verification stage is dropped
(both upstream repositories are pinned by tag instead), the
`RUN --mount`-based UI output detection is replaced with a plain `COPY` (the
pinned JAM release always builds to `dist/`), and the basic-auth and port
override logic is removed (StartOS owns addressing, and the wallet's own
token is the credential).

| What | Value |
| --- | --- |
| Image source | Custom Dockerfile in this repository |
| Architectures | x86_64, aarch64 |
| Entrypoint | `standalone/entrypoint.sh`, run as container init (`s6-overlay` as PID 1) |
| Subcontainers | `joinmarket-ng` — everything: JAM, jmwalletd, maker, taker, obwatcher, Tor, nginx |

## Volume and Data Layout

| Volume | Mount point | Contents |
| --- | --- | --- |
| `main` | `/root/.joinmarket-ng` | Everything the service writes: `wallets/` (encrypted `.jmdat` files), `ssl/` (jmwalletd's self-signed keypair), JoinMarket data files (`cmtdata`, `logs`), and `config.toml` if a user ever writes one |

The service keeps no `store.json`. StartOS-side state is not used; all
settings travel through environment variables.

## File Models

None — the package owns no configuration files on disk. Configuration is
delivered by environment variables (the `SECTION__KEY` convention jmcore
reads on every launch), set in `startos/main.ts`: mainnet network values and
the Bitcoin RPC settings are StartOS-managed, fixed at every start. A hand
written `config.toml` in the data volume is still read by upstream code for
keys the environment does not set, and survives backups; the package never
generates or rewrites it.

## Dependencies

Bitcoin is **required** (running). It provides the RPC backend
(`descriptor_wallet` mode) that jmwalletd syncs wallets through. The package
mounts Bitcoin's published RPC volume read-only at `/mnt/bitcoind` and reads
its cookie from there; the RPC address is resolved over the service bridge
and passed as `BITCOIN__RPC_URL`. The daemon chain restarts when Bitcoin's
bridge address changes or when Bitcoin rewrites its RPC cookie.

## Network Access and Interfaces

| Interface | Type | Container port | Purpose |
| --- | --- | --- | --- |
| `ui` | ui | 80 (HTTP, nginx) | The JAM web interface. nginx serves the static UI and proxies `/api/` and the websocket paths to jmwalletd's HTTPS listener (with its self-signed certificate, inside the container), and `/obwatch/` to the local orderbook watcher. |

jmwalletd itself is bound to loopback inside the subcontainer and is never
exposed directly; Tor runs inside the container for jmcore's mandatory onion
connections to JoinMarket directory servers and peers.

## Installation and First-Run Flow

Install and enable Bitcoin first (this package warns until it is running).
On first launch the entrypoint waits for Bitcoin's RPC, then JAM's own
first-run flow takes over: the first person to open the web interface creates
the wallet, choosing its name, password, and seed phrase. The package creates
no credentials of its own — there is no StartOS-side login in front of the
wallet, so anyone who can reach the interface can claim the instance by
creating its first wallet.

## Actions

None.

## Tasks

None — the service never holds the user on a prompt. Dependency problems are
surfaced through the dependency warning UI and the health checks below.

## Health Checks

| Check | Probes | A failure means |
| --- | --- | --- |
| `main` (ready) | TCP port 80 is listening inside the container | The supervised stack has not come up — typically s6 is still starting, or Tor/nginx failed. Attach to the `joinmarket-ng` subcontainer and read `/var/log/jam-ng/` (nginx, jmwalletd, tor, obwatcher each log there). |

A green check does not mean the wallet is usable: if Bitcoin is unreachable
or still syncing, JAM loads but wallet operations fail with backend errors.

## Backups and Restore

The backup is a whole-volume copy (`ofVolumes`): StartOS stops the service,
copies everything under `/root/.joinmarket-ng` incrementally, and restarts
it. Wallet files, the jmwalletd TLS keypair, and all JoinMarket data files
are captured as-is. Nothing is excluded. Wallet files are encrypted with the
wallet password, but the seed phrase is deliberately **not** in the backup:
a restored wallet that you no longer hold the seed phrase for (and have lost
the password to) is unrecoverable. There is no app-level dump — none is
needed for file-backed wallets.

## Limitations and Differences

1. Mainnet only. The network settings are hardwired; testnet/signet/regtest
   are not reachable through this package.
2. No StartOS config surface. Settings travel through environment variables
   declared in `startos/main.ts`; changing them means editing the package, or
   writing the corresponding key into `config.toml` in the data volume
   (upstream reads it for anything the environment does not set).
3. Directory servers are upstream's built-in mainnet defaults. The package
   ships no custom onion list.
4. The orderbook watcher is the local instance only; it sees the directory
   servers' public orderbook over Tor.
5. No GPG verification at image build time (see [Image and Container
   Runtime](#image-and-container-runtime)); the upstream tags are pinned in
   the Dockerfile and the manifest.

---

## Quick Reference for AI Consumers

```yaml
package_id: joinmarket-ng
image: built from ./Dockerfile in this repository
architectures: [x86_64, aarch64]
subcontainers: [joinmarket-ng]
volumes:
  main: /root/.joinmarket-ng
file_models: []
startos_managed_env_vars:
  - NETWORK_CONFIG__NETWORK
  - NETWORK_CONFIG__BITCOIN_NETWORK
  - BITCOIN__BACKEND_TYPE
  - BITCOIN__RPC_URL
  - BITCOIN__RPC_COOKIE_FILE
  - REMOVE_LOCK_FILES
dependencies: [bitcoind]
interfaces:
  ui: { type: ui, port: 80 }
actions: []
tasks: []
health_checks:
  - main
```
