# JoinMarket NG

## Documentation

- [JoinMarket NG repository](https://github.com/joinmarket-ng/joinmarket-ng) — the backend's README and docs, including the CoinJoin protocol guides.
- [JAM repository](https://github.com/joinmarket-webui/jam) — the web interface this package serves, with its user guide and FAQ.

## What you get on StartOS

One service that runs the whole stack on your server: the JAM web interface
for day-to-day use, the joinmarket-ng wallet behind it, a built-in Tor
connection that all JoinMarket directory and peer traffic goes through, and
your own Bitcoin node as the blockchain backend. Backups cover everything the
service stores — your encrypted wallet files included — and restore as a
straight file copy.

## Getting set up

1. Install **Bitcoin** from the marketplace and let it sync fully. This
   service cannot create or sync wallets until Bitcoin is running and synced.
2. Start JoinMarket NG and open its web interface.
3. Create your wallet through JAM's first-run flow: choose a name, a strong
   wallet password, and write down the seed phrase it shows you. The seed
   phrase is stored nowhere else — not on the server, not in backups.
4. Keep the wallet password and the seed phrase safe. To use the wallet again
   after a restart, unlock it in JAM with the wallet password.

## Using JoinMarket NG

### Web interface

JAM greets you with its first-run wizard on a fresh install. Once a wallet
exists, you unlock it with the wallet password and get the full dashboard:
balances per mixdepth, deposit and withdrawal, the orderbook, and toggles for
maker and taker. Wallet operations run through Tor automatically.

### Maker and taker

In JAM's yield generator (maker) view, your wallet offers liquidity to other
users and earns fees while your server is online. In the taker view you order
a CoinJoin from the orderbook and pay the fees. Both run as background
services inside the package and survive restarts as long as the wallet is
unlocked.

### Backups

Take backups from the service's **Backup** controls. A backup copies your
wallet files while the service is stopped, so a restored instance has the
same wallets ready to unlock. If you ever lose the wallet password, the seed
phrase is the only recovery path — no backup can restore a wallet you cannot
unlock.

## Limitations

- Mainnet only. Testnet, signet, and regtest are not available in this
  package.
- The first wallet is created by whoever opens the web interface first. If
  other people can reach your server's interface addresses, create your
  wallet soon after install so the instance is not claimable.
