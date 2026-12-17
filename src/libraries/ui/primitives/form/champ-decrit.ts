import type { UseComboboxReturnValue } from 'downshift'
import type { FocusEvent } from 'react'

type ProprietesDuChamp<TItem> = UseComboboxReturnValue<TItem>['getInputProps']

type SortieDuChamp = FocusEvent<HTMLInputElement> & {
  nativeEvent: { preventDownshiftDefault?: boolean }
}

const sansReferenceVide = <T extends object>(proprietes: T): T =>
  'aria-activedescendant' in proprietes &&
  proprietes['aria-activedescendant'] === ''
    ? { ...proprietes, 'aria-activedescendant': undefined }
    : proprietes

const rejointLesPropositions = ({
  currentTarget,
  relatedTarget,
}: FocusEvent<HTMLInputElement>): boolean =>
  document
    .getElementById(currentTarget.getAttribute('aria-controls') ?? '')
    ?.closest('.fr-menu-options')
    ?.contains(relatedTarget) ?? false

export const champDecrit =
  <TItem>(
    getInputProps: ProprietesDuChamp<TItem>,
    descriptionId: string,
  ): ProprietesDuChamp<TItem> =>
  (options, autresOptions) => ({
    ...sansReferenceVide(
      getInputProps(
        {
          ...options,
          onBlur: (evenement: SortieDuChamp) => {
            if (rejointLesPropositions(evenement)) {
              evenement.nativeEvent.preventDownshiftDefault = true
              return
            }
            options?.onBlur?.(evenement)
          },
        } as typeof options,
        autresOptions,
      ),
    ),
    'aria-describedby': descriptionId,
  })
