import type { StatutCompte } from '../../domain'

export type SeveriteDuStatut = 'new' | 'info' | 'success' | 'warning' | 'error'

const suffixe = (palier: number): string => (palier === 0 ? '' : ` J+${palier}`)

export const libelleDuStatut = (statut: StatutCompte): string => {
  if (statut._tag === 'Supprime') {
    return 'Supprimé'
  }
  if (statut._tag === 'Administrateur') {
    return 'Admin'
  }
  if (statut._tag === 'InscriptionEnCours') {
    return `Inscription en cours${suffixe(statut.palier)}`
  }
  if (statut._tag === 'Nouveau') {
    return `Nouveau${suffixe(statut.palier)}`
  }
  if (statut._tag === 'Actif') {
    return 'Actif'
  }
  return `Inactif${suffixe(statut.palier)}`
}

const PALIER_EN_ERREUR = 90
const PALIER_EN_AVERTISSEMENT = 30

const severiteDuPalier = (palier: number): SeveriteDuStatut | null => {
  if (palier >= PALIER_EN_ERREUR) {
    return 'error'
  }
  if (palier >= PALIER_EN_AVERTISSEMENT) {
    return 'warning'
  }
  return null
}

const severiteParDefaut: Record<StatutCompte['_tag'], SeveriteDuStatut> = {
  Supprime: 'error',
  Administrateur: 'info',
  InscriptionEnCours: 'new',
  Nouveau: 'info',
  Actif: 'success',
  // Stryker disable next-line StringLiteral: un compte inactif a toujours un palier qui fixe sa sévérité
  Inactif: 'success',
}

export const severiteDuStatut = (statut: StatutCompte): SeveriteDuStatut =>
  ('palier' in statut ? severiteDuPalier(statut.palier) : null) ??
  severiteParDefaut[statut._tag]
