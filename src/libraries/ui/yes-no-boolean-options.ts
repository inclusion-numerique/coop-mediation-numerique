import { labelsToOptions } from './options'

export const yesOrNo = ['yes', 'no'] as const

const yesNoLabels = {
  yes: 'Oui',
  no: 'Non',
} as const satisfies Record<(typeof yesOrNo)[number], string>

export const yesNoBooleanOptions = labelsToOptions(yesNoLabels)

export const booleanToYesNoLabel = (boolean: boolean): string =>
  boolean ? yesNoLabels.yes : yesNoLabels.no
