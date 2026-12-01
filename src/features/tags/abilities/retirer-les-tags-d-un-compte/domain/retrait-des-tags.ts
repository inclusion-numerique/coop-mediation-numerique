import type { Essaimage, TagId } from '../../../domain'

export type RetraitApplique = Essaimage & {
  readonly supprimes: readonly TagId[]
}

export type RetraitDesTags = RetraitApplique & {
  readonly supprimeLe: Date
}

export type BilanDuRetrait = {
  readonly transferes: number
  readonly supprimes: number
}

export const bilanDuRetrait = ({
  supprimes,
  copies,
  reprises,
}: RetraitDesTags): BilanDuRetrait => ({
  transferes:
    reprises.length +
    copies.reduce((total, { depuis }) => total + depuis.length, 0),
  supprimes: supprimes.length,
})
