'use client'

import Script from 'next/script'
import { useEffect } from 'react'
import { environnementClient } from '@/configuration/environnement'
import { estMain } from '@/configuration/projet'
import { adresseMesuree } from './adresse-mesuree'

declare global {
  interface Window {
    _paq?: Pick<unknown[][], 'push'>
  }
}

const commandes = (hote: string, site: string): string[][] => [
  ['setCustomUrl', adresseMesuree(window.location.href)],
  ['setReferrerUrl', adresseMesuree(document.referrer)],
  ['trackPageView'],
  ['enableLinkTracking'],
  ['setTrackerUrl', `//${hote}/matomo.php`],
  ['setSiteId', site],
]

const MesureDAudience = ({ hote, site }: { hote: string; site: string }) => {
  useEffect(() => {
    const file: NonNullable<Window['_paq']> = window._paq ?? []
    window._paq = file
    file.push(...commandes(hote, site))
  }, [hote, site])

  return (
    <Script id="matomo" strategy="lazyOnload" src={`//${hote}/matomo.js`} />
  )
}

export const Matomo = () => {
  const { NODE_ENV, NEXT_PUBLIC_MATOMO_HOST, NEXT_PUBLIC_MATOMO_SITE_ID } =
    environnementClient()

  return estMain() && NODE_ENV === 'production' && NEXT_PUBLIC_MATOMO_HOST ? (
    <MesureDAudience
      hote={NEXT_PUBLIC_MATOMO_HOST}
      site={NEXT_PUBLIC_MATOMO_SITE_ID ?? ''}
    />
  ) : null
}
