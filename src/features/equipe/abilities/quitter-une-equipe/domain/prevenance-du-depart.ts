import type {
  AdhesionArchivee,
  CoordinateurDeLEquipe,
  Courriel,
  NomAffiche,
} from '../../../domain'

export type Partant = {
  readonly nom: NomAffiche
  readonly email: Courriel
}

export type PrevenanceDuDepart = {
  readonly coordinateur: Courriel
  readonly partant: NomAffiche
  readonly le: Date
}

const quitteSaPropreEquipe = (
  coordinateur: CoordinateurDeLEquipe,
  partant: Partant,
): boolean => coordinateur.email === partant.email

export const prevenanceDuDepart = ({
  adhesion,
  coordinateur,
  partant,
}: {
  readonly adhesion: AdhesionArchivee
  readonly coordinateur: CoordinateurDeLEquipe | null
  readonly partant: Partant | null
}): PrevenanceDuDepart | null =>
  coordinateur === null ||
  partant === null ||
  quitteSaPropreEquipe(coordinateur, partant)
    ? null
    : {
        coordinateur: coordinateur.email,
        partant: partant.nom,
        le: adhesion.archiveeLe,
      }
