export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting JoinMarket NG!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  // interfaces.ts
  'The main web interface': 4,
  // dependencies.ts
  'JoinMarket NG needs a Bitcoin node to sync its wallet against.': 5,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
