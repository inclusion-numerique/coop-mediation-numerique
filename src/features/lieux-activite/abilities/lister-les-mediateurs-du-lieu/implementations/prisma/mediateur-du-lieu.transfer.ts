import {
  DEPARTEMENT_PAR_DEFAUT,
  departementDeLActeur,
} from '@/libraries/departement'
import { type CodeDepartement, CodeInsee } from '@/libraries/insee'
import { nomAffiche } from '@/libraries/nom-affiche'
import { MediateurId } from '../../../../domain/identifiants/mediateur-id'
import { RattachementId } from '../../../../domain/identifiants/rattachement-id'
import { UtilisateurId } from '../../../../domain/identifiants/utilisateur-id'
import { siPresent } from '../../../../domain/saisie/saisie'
import {
  type CoordinateurDuMediateur,
  Courriel,
  type DerniereActiviteIci,
  type MediateurDuLieu,
  NombreDeLieux,
  profilDuMediateur,
} from '../../domain'
import type { LigneMediateurDuLieu } from './mediateur-du-lieu.select'

type LigneCoordinateur =
  LigneMediateurDuLieu['mediateur']['coordinations'][number]['coordinateur']['user']

const nomAfficheDe = ({
  firstName,
  lastName,
  name,
  email,
}: {
  firstName: string | null
  lastName: string | null
  name: string | null
  email: string
}) =>
  nomAffiche({
    prenom: firstName,
    nom: lastName,
    nomComplet: name,
    courriel: email,
  })

const departementDuCoordinateur = (
  personneMain: LigneCoordinateur['personneMain'],
): CodeDepartement =>
  departementDeLActeur({
    employeuse: siPresent(CodeInsee.safe)(
      personneMain?.employeuseActuelle?.codeInsee,
    ),
    lieux: [],
  }) ?? DEPARTEMENT_PAR_DEFAUT

const versCoordinateur = (
  coordinateur: LigneCoordinateur,
): CoordinateurDuMediateur | null => {
  const acteurId = UtilisateurId.safe(coordinateur.id)
  return acteurId === null
    ? null
    : {
        acteurId,
        nomAffiche: nomAfficheDe(coordinateur),
        departement: departementDuCoordinateur(coordinateur.personneMain),
      }
}

const derniereActiviteIci = (
  activites: LigneMediateurDuLieu['mediateur']['activites'],
): DerniereActiviteIci => {
  const derniere = activites.at(0)
  return derniere === undefined
    ? { _tag: 'Jamais' }
    : { _tag: 'Le', date: derniere.date }
}

export const versMediateurDuLieu = ({
  id,
  mediateur,
}: LigneMediateurDuLieu): MediateurDuLieu | null => {
  const rattachementId = RattachementId.safe(id)
  const mediateurId = MediateurId.safe(mediateur.id)
  const acteurId = UtilisateurId.safe(mediateur.user.id)
  const courriel = Courriel.safe(mediateur.user.email)
  const nombreDeLieux = NombreDeLieux.safe(mediateur._count.enActivite)

  return rattachementId === null ||
    mediateurId === null ||
    acteurId === null ||
    courriel === null ||
    nombreDeLieux === null
    ? null
    : {
        rattachementId,
        mediateurId,
        acteurId,
        nomAffiche: nomAfficheDe(mediateur.user),
        courriel,
        profil: profilDuMediateur({
          estCoordinateur: mediateur.user.coordinateur !== null,
          estConseillerNumerique:
            mediateur.user.personneMain?.conseillerNumeriqueEnPoste != null,
        }),
        nombreDeLieux,
        coordinateurs: mediateur.coordinations
          .map(({ coordinateur }) => versCoordinateur(coordinateur.user))
          .filter((coordinateur) => coordinateur !== null),
        derniereActiviteIci: derniereActiviteIci(mediateur.activites),
      }
}
