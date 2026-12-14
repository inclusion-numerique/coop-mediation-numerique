import type { OptionsDeFiltre } from '../../domain'

type OptionDeTag = {
  readonly value: string
  readonly label: string
}

export type OptionsDeFiltrePresentees = {
  readonly tags: readonly OptionDeTag[]
  readonly derniere: Date | undefined
}

export const optionsDeFiltrePresentees = ({
  tags,
  periodeCouverte,
}: OptionsDeFiltre): OptionsDeFiltrePresentees => ({
  tags: tags.map(({ id, nom }) => ({ value: id, label: nom })),
  derniere: periodeCouverte?.au,
})
