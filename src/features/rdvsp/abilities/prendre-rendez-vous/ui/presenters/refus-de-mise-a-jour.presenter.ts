import type { refusDeMiseAJour } from '../../domain/rendez-vous-demande'
import { messageDuRefus } from '../labels/refus-de-mise-a-jour.labels'

export const avertissementDesRefus = (
  refus: readonly (typeof refusDeMiseAJour)[number][],
): string | null => {
  const messages = [...new Set(refus.map((motif) => messageDuRefus[motif]))]
  return messages.length === 0
    ? null
    : `Le rendez-vous est demandé. ${messages.join(' ')}`
}
