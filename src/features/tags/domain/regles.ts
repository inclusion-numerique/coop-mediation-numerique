import { type Acteur, coordinateurDe, mediateurDe } from './acteur'
import type { CoordinateurId } from './coordinateur-id'
import { auMoinsAussiLarge, type Portee, type Proprietaire } from './portee'
import type { Tag } from './tag'

const estDeSesEquipes = (
  acteur: Acteur,
  coordinateurId: CoordinateurId,
): boolean =>
  coordinateurDe(acteur) === coordinateurId ||
  acteur.equipes.some((equipe) => equipe.coordinateurId === coordinateurId)

const estLeProprietaire = (
  acteur: Acteur,
  proprietaire: Proprietaire,
): boolean =>
  proprietaire._tag === 'Mediateur'
    ? mediateurDe(acteur) === proprietaire.mediateurId
    : coordinateurDe(acteur) === proprietaire.coordinateurId

export const peutGerer =
  (acteur: Acteur) =>
  (portee: Portee): boolean => {
    if (portee._tag === 'Personnel') {
      return estLeProprietaire(acteur, portee.proprietaire)
    }
    if (portee._tag === 'Equipe') {
      return estDeSesEquipes(acteur, portee.coordinateurId)
    }
    // Stryker disable next-line ConditionalExpression: un tag national n’a pas de département, la comparaison rend déjà false
    if (portee._tag === 'Departemental') {
      return (
        coordinateurDe(acteur) !== null &&
        acteur.departement === portee.departement
      )
    }
    return false
  }

export const peutVoir =
  (acteur: Acteur) =>
  (portee: Portee): boolean => {
    if (portee._tag === 'Personnel') {
      return estLeProprietaire(acteur, portee.proprietaire)
    }
    if (portee._tag === 'Equipe') {
      return estDeSesEquipes(acteur, portee.coordinateurId)
    }
    if (portee._tag === 'Departemental') {
      return acteur.departement === portee.departement
    }
    return true
  }

export const peutFusionnerVers =
  (acteur: Acteur) =>
  (source: Tag, destination: Tag): boolean =>
    source.id !== destination.id &&
    peutGerer(acteur)(source.portee) &&
    peutVoir(acteur)(destination.portee) &&
    auMoinsAussiLarge(destination.portee._tag, source.portee._tag)
