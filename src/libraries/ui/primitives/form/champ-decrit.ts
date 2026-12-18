import type {
  GetPropsCommonOptions,
  Overwrite,
  UseComboboxGetInputPropsOptions,
  UseComboboxGetInputPropsReturnValue,
  UseComboboxReturnValue,
} from 'downshift'
import type { FocusEvent } from 'react'

export type ProprietesDuChampDecrit = (
  options?: UseComboboxGetInputPropsOptions,
  autresOptions?: GetPropsCommonOptions,
) => Overwrite<
  UseComboboxGetInputPropsReturnValue,
  UseComboboxGetInputPropsOptions
>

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
    getInputProps: UseComboboxReturnValue<TItem>['getInputProps'],
    descriptionId: string,
  ): ProprietesDuChampDecrit =>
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
        },
        autresOptions,
      ),
    ),
    'aria-describedby': descriptionId,
  })
