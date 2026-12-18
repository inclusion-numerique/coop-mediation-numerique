import { createGetHtmlAttributes } from '@codegouvfr/react-dsfr/next-app-router/server-only-index'
import { defaultColorScheme } from './default-color-scheme'

export const { getHtmlAttributes } = createGetHtmlAttributes({
  defaultColorScheme,
})
