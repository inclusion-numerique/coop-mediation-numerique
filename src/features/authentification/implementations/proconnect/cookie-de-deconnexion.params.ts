import { getServerBaseUrl } from '@/configuration/projet/serveur'
import { SECONDES_PAR_JOUR, SECONDES_PAR_MINUTE } from '@/libraries/date'

export const ID_TOKEN = 'proconnect-id-token'
export const DECONNEXION_EN_COURS = 'proconnect-deconnexion'

const CONSERVATION_DE_L_ID_TOKEN_EN_JOURS = 30
const DUREE_DE_LA_DECONNEXION_EN_MINUTES = 10

const reserveAuServeur = () =>
  ({
    httpOnly: true,
    sameSite: 'lax',
    path: '/deconnexion',
    secure: getServerBaseUrl({ absolutePath: true }).startsWith('https://'),
  }) as const

export const cookieDeLIdToken = () => ({
  ...reserveAuServeur(),
  maxAge: CONSERVATION_DE_L_ID_TOKEN_EN_JOURS * SECONDES_PAR_JOUR,
})

export const cookieDeLaDeconnexion = () => ({
  ...reserveAuServeur(),
  maxAge: DUREE_DE_LA_DECONNEXION_EN_MINUTES * SECONDES_PAR_MINUTE,
})
