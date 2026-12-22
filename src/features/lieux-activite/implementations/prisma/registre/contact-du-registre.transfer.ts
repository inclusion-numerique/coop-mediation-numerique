import {
  Contact,
  type Courriel,
  Telephone,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Prisma } from '@/generated/prisma/client'
import {
  courrielsValides,
  nonVide,
  SEPARATEUR_LISTE,
  siPresent,
  sitesWebSaisis,
} from '../../../domain/saisie/saisie'

const estObjet = (valeur: unknown): valeur is Record<string, unknown> =>
  valeur instanceof Object

const texteDe = (
  source: Record<string, unknown>,
  clef: string,
): string | null => {
  const valeur = source[clef]

  return typeof valeur === 'string' ? nonVide(valeur) : null
}

const courrielsDe = (contact: Record<string, unknown>): readonly Courriel[] => {
  const { courriels } = contact
  const email = estObjet(courriels) ? courriels['email'] : null

  return courrielsValides(
    // Stryker disable next-line StringLiteral: aucune chaîne de remplacement ne fait un courriel valide
    (typeof email === 'string' ? email : '').split(SEPARATEUR_LISTE),
  )
}

const telephoneDe = (contact: Record<string, unknown>): Telephone | null =>
  siPresent(Telephone.safe)(texteDe(contact, 'telephone'))

export const contactDuRegistre = (contact: Prisma.JsonValue): Contact => {
  if (!estObjet(contact)) {
    return Contact({})
  }

  const telephone = telephoneDe(contact)
  const courriels = courrielsDe(contact)
  const sitesWeb = sitesWebSaisis(texteDe(contact, 'site_web'))

  return Contact({
    ...(telephone == null ? {} : { telephone }),
    ...(courriels.length === 0 ? {} : { courriels: [...courriels] }),
    ...(sitesWeb.length === 0 ? {} : { site_web: [...sitesWeb] }),
  })
}
