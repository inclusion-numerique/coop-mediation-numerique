import { dureeAsString } from '@/libraries/date'
import { labelsToOptions } from '@/libraries/ui'
import {
  dureeAccompagnementParDefautLabels,
  dureeAccompagnementPersonnaliseeValue,
} from '../../labels/libelles/duree-accompagnement.labels'

const libelleDe = (duree: string): string =>
  duree === dureeAccompagnementPersonnaliseeValue
    ? dureeAccompagnementParDefautLabels.personnaliser
    : dureeAsString(Number.parseInt(duree, 10))

export const optionsDeDuree = ({
  dureesFrequentes,
  incluse,
}: {
  readonly dureesFrequentes: readonly number[]
  readonly incluse?: string | null | undefined
}) =>
  labelsToOptions(
    Object.fromEntries(
      new Map([
        ...dureesFrequentes.map((duree): readonly [string, string] => [
          duree.toString(),
          dureeAsString(duree),
        ]),
        ...Object.entries(dureeAccompagnementParDefautLabels),
        ...(incluse == null ? [] : [[incluse, libelleDe(incluse)] as const]),
      ]),
    ),
  )
