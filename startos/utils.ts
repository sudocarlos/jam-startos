import { T } from '@start9labs/start-sdk'
import {
  rpcCookieName,
  rpcLocalHostId,
  rpcPortLocal,
} from 'bitcoin-core-startos/startos/utils'
import { sdk } from './sdk'

/** The container port nginx serves the JAM web UI on. */
export const uiPort = 80

/** Where the joinmarket-ng data volume is mounted inside the subcontainer. */
export const joinmarketDataDir = '/root/.joinmarket-ng'

export const bitcoindMountpoint = '/mnt/bitcoind'
export const bitcoindCookieFile = `${bitcoindMountpoint}/${rpcCookieName}`

/** Bitcoin's direct RPC endpoint over the LXC bridge. */
export const bitcoindRpc = (effects: T.Effects) =>
  sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: rpcLocalHostId,
      internalPort: rpcPortLocal,
    })
    .const()

/** Shared ids, consistent across the manifest, main and backups. */
export const imageId = 'joinmarket-ng'
export const volumeId = 'main'
export const subcontainerId = 'joinmarket-ng'
