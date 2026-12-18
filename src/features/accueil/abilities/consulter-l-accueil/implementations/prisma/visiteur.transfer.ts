import {
  CoordinateurId,
  Email,
  MediateurId,
  NomComplet,
  Prenom,
  type Visiteur,
} from '../../domain'
import type { VisiteurEnBase } from './visiteur.select'

export const versVisiteur = (utilisateur: VisiteurEnBase): Visiteur => ({
  prenom: Prenom.safe(utilisateur.firstName ?? ''),
  nomComplet: NomComplet.safe(utilisateur.name ?? ''),
  email: Email(utilisateur.email),
  mediateurId:
    utilisateur.mediateur === null
      ? null
      : MediateurId(utilisateur.mediateur.id),
  coordinateurId:
    utilisateur.coordinateur === null
      ? null
      : CoordinateurId(utilisateur.coordinateur.id),
  presentationVue: utilisateur.hasSeenOnboarding !== null,
})
