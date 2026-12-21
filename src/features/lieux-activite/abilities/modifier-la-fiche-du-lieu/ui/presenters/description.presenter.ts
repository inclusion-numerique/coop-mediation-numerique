import {
  type FormationLabelPropose,
  formationsLabelsProposees,
} from '@/features/lieux-activite/domain/nomenclatures'
import { assainirLeTexteRiche } from '@/libraries/texte-riche'
import type { Fiche } from '../../../../domain/fiche'
import { aucuneValeur } from './section-vide.presenter'

export type DescriptionAffichee = {
  readonly presentationResume: string | null
  readonly presentationDetail: string | null
  readonly formationsLabels: readonly FormationLabelPropose[]
  readonly estVide: boolean
}

const contenuAffichable = (texteRiche: string | undefined): string | null =>
  texteRiche !== undefined && assainirLeTexteRiche(texteRiche).trim() !== ''
    ? texteRiche
    : null

export const description = (fiche: Fiche): DescriptionAffichee => {
  const presentationDetail = contenuAffichable(fiche.presentation?.detail)
  return {
    presentationResume: fiche.presentation?.resume ?? null,
    presentationDetail,
    formationsLabels: formationsLabelsProposees(fiche.formationsLabels),
    estVide: aucuneValeur([fiche.presentation?.resume, presentationDetail]),
  }
}
