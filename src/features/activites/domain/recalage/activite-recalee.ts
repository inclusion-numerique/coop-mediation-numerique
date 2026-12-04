import type { Commune } from '../commune'
import type { DateDActivite } from '../date-d-activite'
import type { ActiviteId } from '../identifiants/activite-id'
import type { SituationFigee } from '../mediation/situation-figee'

export type ActiviteARecaler =
  | {
      readonly _tag: 'ImportV1'
      readonly id: ActiviteId
      readonly situation: SituationFigee
    }
  | {
      readonly _tag: 'Saisie'
      readonly id: ActiviteId
      readonly date: DateDActivite
      readonly aDistance: boolean
      readonly situation: SituationFigee
    }

export type CommuneADistance =
  | { readonly _tag: 'Inchangee' }
  | { readonly _tag: 'Rattachee'; readonly commune: Commune | null }

export type ActiviteRecalee =
  | {
      readonly _tag: 'ImportV1'
      readonly id: ActiviteId
      readonly avant: SituationFigee
      readonly apres: SituationFigee
    }
  | {
      readonly _tag: 'Saisie'
      readonly id: ActiviteId
      readonly date: DateDActivite
      readonly avant: SituationFigee
      readonly apres: SituationFigee
      readonly communeADistance: CommuneADistance
    }

export const communeInchangee: CommuneADistance = { _tag: 'Inchangee' }

export const aChange = ({ avant, apres }: ActiviteRecalee): boolean =>
  avant.employeuse !== apres.employeuse ||
  avant.conseillerNumerique !== apres.conseillerNumerique
