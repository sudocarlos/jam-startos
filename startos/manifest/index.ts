import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'joinmarket-ng',
  title: 'JoinMarket NG',
  license: 'MIT',
  // TODO: confirm the publishing org with the maintainer before the first push
  packageRepo: 'https://github.com/Start9-Community/joinmarket-ng-startos',
  upstreamRepo: 'https://github.com/joinmarket-ng/joinmarket-ng',
  marketingUrl: 'https://github.com/joinmarket-webui/jam',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  images: {
    'joinmarket-ng': {
      source: {
        dockerBuild: {
          dockerfile: 'Dockerfile',
          workdir: '.',
          buildArgs: {
            JAM_REPO_REF: 'v2.0.0-beta.4',
            JM_NG_REPO_REF: '0.44.1',
          },
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
