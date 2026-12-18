import {
  Select as DsfrSelect,
  type SelectProps as DsfrSelectProps,
} from '@codegouvfr/react-dsfr/SelectNext'
import classNames from 'classnames'
import type { ChangeEvent } from 'react'
import { useChamp } from '../hooks/use-champ'
import { Label } from './Label'

type Option<T extends string> = DsfrSelectProps.Option<T>

type SelectProps = Omit<DsfrSelectProps<Option<string>[]>, 'name'> & {
  isPending: boolean
}

const LONGUEUR_LISIBLE_SUR_MOBILE = 20

const sansExtra = ({
  extra: _,
  ...option
}: Option<string> & { extra?: unknown }) => option

export const Select = ({
  isPending,
  label,
  options,
  ...props
}: SelectProps) => {
  const { name, state, handleBlur, handleChange } = useChamp<string>()
  const errors: Error[] = state.meta.errors
  const hasErrors = errors.length > 0 && state.meta.isTouched
  const message = hasErrors ? errors[0]?.message : undefined

  const choisie = options.find(({ value }) => value === state.value)?.label

  return (
    <>
      <DsfrSelect
        {...(hasErrors ? { state: 'error' as const } : {})}
        {...(message === undefined
          ? {}
          : { stateRelatedMessage: <span role="alert">{message}</span> })}
        label={<Label hasErrors={hasErrors}>{label}</Label>}
        options={options.map(sansExtra)}
        disabled={isPending}
        nativeSelectProps={{
          name,
          'aria-invalid': hasErrors || undefined,
          value: state.value,
          onBlur: handleBlur,
          onChange: (e: ChangeEvent<HTMLSelectElement>) =>
            handleChange(e.target.value),
          className: classNames('fr-select--white', props.className),
        }}
        {...props}
      />
      {typeof choisie === 'string' &&
        choisie.length > LONGUEUR_LISIBLE_SUR_MOBILE && (
          <p
            aria-hidden
            className="fr-hidden-sm fr-text--sm fr-text-mention--grey fr-mt-n4v fr-mb-6v"
          >
            {choisie}
          </p>
        )}
    </>
  )
}
