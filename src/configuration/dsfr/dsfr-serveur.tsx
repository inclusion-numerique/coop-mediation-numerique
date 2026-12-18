import {
  createGetHtmlAttributes,
  DsfrHeadBase,
  type DsfrHeadProps,
} from '@codegouvfr/react-dsfr/next-app-router/server-only-index'
import { headers } from 'next/headers'
import Link from 'next/link'
import { ENTETE_DU_NONCE } from '@/configuration/nextjs/politique-de-securite'
import { defaultColorScheme } from './default-color-scheme'

export const { getHtmlAttributes } = createGetHtmlAttributes({
  defaultColorScheme,
})

export const DsfrHead = async (props: DsfrHeadProps) => {
  const nonce = (await headers()).get(ENTETE_DU_NONCE)
  return <DsfrHeadBase Link={Link} {...props} {...(nonce ? { nonce } : {})} />
}
