'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { useFieldContext } from '@/libraries/formulaire/form-context'
import { Input, type InputProps } from './Input'

export type StepperStackedProps = InputProps & {
  min?: number
  max: number
  step?: number
  addTitle: string
  removeTitle: string
}

export const StepperStacked = ({
  isPending,
  label,
  min = 0,
  max,
  step = 1,
  addTitle,
  removeTitle,
  classes,
  nativeInputProps,
  ...props
}: StepperStackedProps) => {
  const field = useFieldContext<number | undefined>()
  const valeur = field.state.value ?? 0

  return (
    <Input
      size="x-large"
      label={label}
      classes={{
        ...classes,
        nativeInputOrTextArea: classNames(
          'fr-input--plus-minus',
          classes?.nativeInputOrTextArea,
        ),
        label: classNames(
          'fr-champ-a-libelle fr-position-absolute fr-text--sm fr-mb-0 fr-text--medium fr-index-1 fr-position-absolute--center-y fr-ml-6v fr-label--dans-le-champ',
          classes?.label,
        ),
      }}
      nativeInputProps={{
        ...nativeInputProps,
        type: 'number',
        min,
        max,
        step,
      }}
      addonEnd={
        <span className="fr-flex fr-direction-column">
          <Button
            className="fr-input-control--plus-stacked"
            disabled={valeur >= max}
            priority="tertiary"
            iconId="fr-icon-add-line"
            title={addTitle}
            aria-label={addTitle}
            nativeButtonProps={{ type: 'button', tabIndex: -1 }}
            onClick={() => field.setValue(Math.min(valeur + step, max))}
          />
          <Button
            className="fr-input-control--minus-stacked"
            disabled={valeur <= min}
            priority="tertiary"
            iconId="fr-icon-subtract-line"
            title={removeTitle}
            aria-label={removeTitle}
            nativeButtonProps={{ type: 'button', tabIndex: -1 }}
            onClick={() => field.setValue(Math.max(valeur - step, min))}
          />
        </span>
      }
      isPending={isPending}
      {...props}
    />
  )
}
