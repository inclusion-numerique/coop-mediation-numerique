import { getServerBaseUrl } from '@/configuration/projet/serveur'

export const ID_TOKEN = 'proconnect-id-token'
export const DECONNEXION_EN_COURS = 'proconnect-deconnexion'

const TRENTE_JOURS_EN_SECONDES = 30 * 24 * 60 * 60
const DIX_MINUTES_EN_SECONDES = 10 * 60

const reserveAuServeur = () =>
  ({
    httpOnly: true,
    sameSite: 'lax',
    path: '/deconnexion',
    secure: getServerBaseUrl({ absolutePath: true }).startsWith('https://'),
  }) as const

export const cookieDeLIdToken = () => ({
  ...reserveAuServeur(),
  maxAge: TRENTE_JOURS_EN_SECONDES,
})

export const cookieDeLaDeconnexion = () => ({
  ...reserveAuServeur(),
  maxAge: DIX_MINUTES_EN_SECONDES,
})
