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

type Option = readonly [string, string]

// Stryker disable BlockStatement,ArrowFunction,ArithmeticOperator: Object.fromEntries range déjà les clés entières par ordre croissant, avant les autres ; le tri dit l'ordre voulu sans le changer
const rangDe = ([duree]: Option): number => {
  const minutes = Number.parseInt(duree, 10)

  return Number.isNaN(minutes) ? Number.MAX_SAFE_INTEGER : minutes
}

const ordreDesDurees = (une: Option, autre: Option): number =>
  rangDe(une) - rangDe(autre)
// Stryker restore BlockStatement,ArrowFunction,ArithmeticOperator

export const optionsDeDuree = ({
  dureesFrequentes,
  incluse,
}: {
  readonly dureesFrequentes: readonly number[]
  readonly incluse?: string | null | undefined
}) =>
  labelsToOptions(
    Object.fromEntries(
      new Map(
        [
          ...dureesFrequentes.map(
            (duree): Option => [duree.toString(), dureeAsString(duree)],
          ),
          ...Object.entries(dureeAccompagnementParDefautLabels),
          ...(incluse == null ? [] : [[incluse, libelleDe(incluse)] as const]),
        ].toSorted(ordreDesDurees),
      ),
    ),
  )
