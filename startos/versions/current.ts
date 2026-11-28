import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.44.1:0',
  releaseNotes: {
    en_US: 'Initial release of JoinMarket NG for StartOS',
    es_ES: 'Primera versión de JoinMarket NG para StartOS',
    de_DE: 'Erstveröffentlichung von JoinMarket NG für StartOS',
    pl_PL: 'Pierwsze wydanie JoinMarket NG dla StartOS',
    fr_FR: 'Première version de JoinMarket NG pour StartOS',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
