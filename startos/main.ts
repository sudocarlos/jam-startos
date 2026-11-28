import { FileHelper } from '@start9labs/start-sdk'
import { manifest } from 'bitcoin-core-startos/startos/manifest'
import { rpcVolumeId } from 'bitcoin-core-startos/startos/utils'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  bitcoindCookieFile,
  bitcoindMountpoint,
  bitcoindRpc,
  imageId,
  joinmarketDataDir,
  subcontainerId,
  uiPort,
  volumeId,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting JoinMarket NG!'))

  // Null while Bitcoin publishes no rpc-local binding; .const() restarts main when it appears.
  const rpcAddress = await bitcoindRpc(effects)

  const container = sdk.SubContainer.of(
    effects,
    { imageId },
    sdk.Mounts.of()
      .mountVolume({
        volumeId,
        subpath: null,
        mountpoint: joinmarketDataDir,
        readonly: false,
      })
      .mountDependency<typeof manifest>({
        dependencyId: 'bitcoind',
        volumeId: rpcVolumeId,
        subpath: null,
        mountpoint: bitcoindMountpoint,
        readonly: true,
      }),
    subcontainerId,
  )

  // Restart only when Bitcoin writes a replacement cookie — an absent cookie
  // means Bitcoin is down.
  const rootfs = await container.rootfs
  await FileHelper.string(`${rootfs}${bitcoindCookieFile}`)
    .read(
      (cookie) => cookie,
      (prev, next) => next === null || prev === next,
    )
    .const(effects)

  return sdk.Daemons.of(effects).addDaemon('main', {
    subcontainer: container,
    exec: {
      command: sdk.useEntrypoint(),
      runAsInit: true,
      env: {
        REMOVE_LOCK_FILES: 'true',
        NETWORK_CONFIG__NETWORK: 'mainnet',
        NETWORK_CONFIG__BITCOIN_NETWORK: 'mainnet',
        BITCOIN__BACKEND_TYPE: 'descriptor_wallet',
        BITCOIN__RPC_URL: `http://${rpcAddress}`,
        BITCOIN__RPC_COOKIE_FILE: bitcoindCookieFile,
      },
    },
    ready: {
      display: i18n('Web Interface'),
      fn: () =>
        sdk.healthCheck.checkPortListening(effects, uiPort, {
          successMessage: i18n('The web interface is ready'),
          errorMessage: i18n('The web interface is not ready'),
        }),
    },
    requires: [],
  })
})
