import type { TagDuCoordinateur } from '../../../domain'
import type { EquipeQuittee } from './ports'

export const tagsAGarder = ({
  resteMembre,
  coordonneLEquipe,
  tagsEmployes,
}: EquipeQuittee): readonly TagDuCoordinateur[] =>
  resteMembre || coordonneLEquipe ? [] : tagsEmployes
