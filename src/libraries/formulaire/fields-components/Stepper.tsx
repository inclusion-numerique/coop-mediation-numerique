'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { useFieldContext } from '@/libraries/formulaire/form-context'
import { Input, type InputProps } from './Input'

export type StepperProps = InputProps & {
  min?: number | undefined
  max?: number | undefined
  step?: number | undefined
  size?: 'small' | 'medium' | 'large' | undefined
  addTitle: string
  removeTitle: string
}

export const Stepper = ({
  isPending,
  label,
  min = 0,
  max,
  step = 1,
  size = 'medium',
  addTitle,
  removeTitle,
  classes,
  nativeInputProps,
  ...props
}: StepperProps) => {
  const field = useFieldContext<number | undefined>()
  const valeur = field.state.value ?? 0

  return (
    <Input
      size={size}
      classes={{
        ...classes,
        nativeInputOrTextArea: classNames(
          'fr-input--plus-minus',
          classes?.nativeInputOrTextArea,
        ),
      }}
      label={label}
      nativeInputProps={{
        ...nativeInputProps,
        type: 'number',
        min,
        step,
        max,
      }}
      addonStart={
        <Button
          disabled={field.state.value === min}
          size={size}
          priority="tertiary"
          iconId="fr-icon-subtract-line"
          title={removeTitle}
          aria-label={removeTitle}
          nativeButtonProps={{ type: 'button', tabIndex: -1 }}
          onClick={() => field.setValue(Math.max(valeur - step, min))}
        />
      }
      addonEnd={
        <Button
          {...(max == null ? {} : { disabled: field.state.value === max })}
          size={size}
          priority="tertiary"
          iconId="fr-icon-add-line"
          title={addTitle}
          aria-label={addTitle}
          nativeButtonProps={{ type: 'button', tabIndex: -1 }}
          onClick={() =>
            max != null
              ? field.setValue(Math.min(valeur + step, max))
              : field.setValue(valeur + step)
          }
        />
      }
      isPending={isPending}
      {...props}
    />
  )
}
