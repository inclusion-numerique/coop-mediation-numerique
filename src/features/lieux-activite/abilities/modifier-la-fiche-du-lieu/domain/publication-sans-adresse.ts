import { estPublie } from '../../../domain/cartographie-nationale/visibilite-cartographie'
import type { Lieu } from '../../../domain/lieu'
import type { ModificationLieu } from './modification-lieu'

export const laisseUnePublicationSansAdresse = (
  lieu: Lieu,
  { _tag }: ModificationLieu,
): boolean =>
  _tag === 'VisibiliteCartographie' &&
  estPublie(lieu.visibilite) &&
  lieu.banId == null
