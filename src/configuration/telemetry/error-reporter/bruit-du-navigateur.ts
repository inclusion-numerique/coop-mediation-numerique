import type { init } from '@sentry/nextjs'

type OptionsDeSentry = NonNullable<Parameters<typeof init>[0]>

export const BRUIT_DU_NAVIGATEUR = {
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'func sseError not found',
    "Cannot read properties of undefined (reading 'M_ID')",
  ],
  denyUrls: [
    /^chrome-extension:\/\//,
    /^moz-extension:\/\//,
    /^safari-(web-)?extension:\/\//,
    /^webkit-masked-url:\/\//,
  ],
} satisfies OptionsDeSentry
