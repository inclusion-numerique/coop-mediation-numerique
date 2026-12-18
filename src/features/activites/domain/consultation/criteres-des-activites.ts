import type { CodeDepartement, CodeInsee } from '@/libraries/insee'
import type { BeneficiaireId } from '../identifiants/beneficiaire-id'
import type { EmployeuseId } from '../identifiants/employeuse-id'
import type { LieuActiviteId } from '../identifiants/lieu-activite-id'
import type { MediateurId } from '../identifiants/mediateur-id'
import type { TagId } from '../identifiants/tag-id'
import type { TypeDActivite } from '../mediation/type-d-activite'
import type { SourceDeLActivite } from '../rendez-vous/source-de-l-activite'
import type { StatutDeRendezVous } from '../rendez-vous/statut-de-rendez-vous'
import type { FiltreDOrigine } from './filtre-d-origine'
import type { FiltreDeDemarche } from './filtre-de-demarche'
import type { FiltreDeDispositif } from './filtre-de-dispositif'
import type { Periode } from './periode'
import type { ThematiqueRecherchee } from './thematique-recherchee'

export type CriteresDesActivites = {
  readonly periode: Periode | null
  readonly types: readonly TypeDActivite[]
  readonly statutsDeRendezVous: readonly StatutDeRendezVous[]
  readonly mediateurs: readonly MediateurId[]
  readonly beneficiaires: readonly BeneficiaireId[]
  readonly communes: readonly CodeInsee[]
  readonly departements: readonly CodeDepartement[]
  readonly lieux: readonly LieuActiviteId[]
  readonly thematiques: readonly ThematiqueRecherchee[]
  readonly demarche: FiltreDeDemarche | null
  readonly tags: readonly TagId[]
  readonly employeuses: readonly EmployeuseId[]
  readonly dispositif: FiltreDeDispositif | null
  readonly origine: FiltreDOrigine | null
  readonly source: SourceDeLActivite | null
}

export const estFiltre = (criteres: CriteresDesActivites): boolean =>
  Object.values(criteres).some(
    (valeur) =>
      valeur !== null && (!Array.isArray(valeur) || valeur.length > 0),
  )
