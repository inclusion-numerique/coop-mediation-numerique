import { SERVICE_ADRESSE_INDISPONIBLE } from '../api-adresse'

const TEXTE_PERDU = 'le texte saisi ne sera pas enregistré.'

export const AUCUN_CHOIX = `Choisissez une proposition dans la liste : sans ce choix, ${TEXTE_PERDU}`

export const SERVICE_INDISPONIBLE_SANS_CHOIX = `${SERVICE_ADRESSE_INDISPONIBLE} Sans choix dans la liste, ${TEXTE_PERDU}`

export const messageDeLaRecherche = ({
  saisie,
  choisie,
  ouverte,
  quittee,
  indisponible,
}: {
  readonly saisie: string
  readonly choisie: boolean
  readonly ouverte: boolean
  readonly quittee: boolean
  readonly indisponible: boolean
}): string => {
  if (choisie || ouverte || saisie.trim() === '') {
    return ''
  }
  if (indisponible) {
    return SERVICE_INDISPONIBLE_SANS_CHOIX
  }
  return quittee ? AUCUN_CHOIX : ''
}
