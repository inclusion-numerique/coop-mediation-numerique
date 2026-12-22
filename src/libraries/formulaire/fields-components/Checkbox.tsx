import classNames from 'classnames'
import {
  type ChangeEvent,
  type DetailedHTMLProps,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
} from 'react'
import type { Pictogram } from '@/libraries/pictograms'
import { AideContextuelle } from '@/libraries/ui/primitives'
import { casesCochees } from '../cases-cochees'
import { useChamp } from '../hooks/use-champ'

type OptionDeCase<T> = {
  label: ReactNode
  value: T
  hint?: string | undefined
  extra?:
    | {
        illustration?: string | Pictogram | undefined
        disabled?: boolean | undefined
        hintText?: string | undefined
        tooltips?: readonly string[] | undefined
      }
    | undefined
  nativeInputProps?:
    | DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>
    | undefined
}

type CheckboxProps<T> = {
  isPending: boolean
  isTiled?: boolean | undefined
  small?: boolean | undefined
  exclusives?: readonly T[] | undefined
  legend?: ReactNode | undefined
  hintText?: ReactNode | undefined
  orientation?: 'vertical' | 'horizontal' | undefined
  className?: string | undefined
  classes?: { content?: string | undefined } | undefined
  options: OptionDeCase<T>[]
}

const toggleValueFor =
  <T,>(option: { value: T }) =>
  (value: T) =>
    value !== option.value

const arrayOrEmpty = <T,>(value: T[] | T | null) =>
  Array.isArray(value) ? value : []

const setValue =
  <T,>(
    option: { value: T },
    isSingleCheckbox: boolean,
    exclusives: readonly T[],
  ) =>
  ({ value }: { value: T | T[] | null }) =>
    isSingleCheckbox
      ? option.value
      : casesCochees(arrayOrEmpty(value), option.value, exclusives)

const removeValue =
  <T,>(option: { value: T }, isSingleCheckbox: boolean) =>
  ({ value }: { value: T | T[] | null }) =>
    isSingleCheckbox ? null : arrayOrEmpty(value).filter(toggleValueFor(option))

const isChecked =
  <T,>(option: { value: T }, isSingleCheckbox: boolean) =>
  ({ value }: { value: T | T[] | null }) =>
    isSingleCheckbox
      ? value === option.value
      : arrayOrEmpty(value).includes(option.value)

const Illustration = ({
  extra,
}: {
  extra?:
    | {
        illustration?: string | Pictogram | undefined
      }
    | undefined
}) => {
  if (extra?.illustration == null) {
    return null
  }
  return typeof extra.illustration === 'string' ? (
    <img
      width={56}
      src={extra.illustration}
      alt=""
      className="fr-ml-2v"
      style={{ minWidth: 40 }}
    />
  ) : (
    <extra.illustration width={56} height={56} style={{ minWidth: 40 }} />
  )
}

const Aide = <T,>({ option: { label, extra } }: { option: OptionDeCase<T> }) =>
  extra?.tooltips && (
    <div
      className="fr-checkbox-group__aide fr-position-absolute"
      style={{ top: 1, right: 1 }}
    >
      <AideContextuelle libelle={label}>
        {extra.tooltips.length === 1 ? (
          <p>{extra.tooltips[0]}</p>
        ) : (
          <ul className="fr-raw-list">
            {extra.tooltips.map((tooltip) => (
              <li key={tooltip}>{tooltip}</li>
            ))}
          </ul>
        )}
      </AideContextuelle>
    </div>
  )

const Case = <T,>({
  id,
  option,
  isTiled,
  small,
  className,
  erreur,
  inputProps,
}: {
  id: string
  option: OptionDeCase<T>
  isTiled: boolean
  small: boolean
  className?: string | undefined
  erreur?: string | undefined
  inputProps: DetailedHTMLProps<
    InputHTMLAttributes<HTMLInputElement>,
    HTMLInputElement
  >
}) => (
  <div
    className={classNames(
      'fr-checkbox-group',
      small && 'fr-checkbox-group--sm',
      erreur !== undefined && 'fr-checkbox-group--error',
      className,
    )}
  >
    <input
      type="checkbox"
      id={id}
      {...(erreur === undefined
        ? {}
        : { 'aria-invalid': true, 'aria-describedby': `${id}-message` })}
      {...inputProps}
    />
    <label className="fr-label" htmlFor={id}>
      <span className="fr-flex fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v fr-width-full fr-height-full">
        <span className="fr-flex fr-direction-column">
          {option.label}
          {option.hint && (
            <span className="fr-text--xs fr-mb-0 fr-text-mention--grey fr-text--regular">
              {option.hint}
            </span>
          )}
        </span>
        {isTiled && <Illustration extra={option.extra} />}
      </span>
      {option.extra?.hintText !== undefined && (
        <span className="fr-hint-text">{option.extra.hintText}</span>
      )}
    </label>
    {isTiled && <Aide option={option} />}
    {erreur !== undefined && (
      <div className="fr-messages-group">
        <p
          id={`${id}-message`}
          role="alert"
          className="fr-message fr-message--error"
        >
          {erreur}
        </p>
      </div>
    )}
  </div>
)

const casesDuChamp = <T,>({
  id,
  champ: { name, state, handleBlur, handleChange },
  options,
  isTiled,
  small,
  isPending,
  exclusives,
  isSingleCheckbox,
}: Pick<CheckboxProps<T>, 'options' | 'isPending'> & {
  id: string
  champ: Pick<
    ReturnType<typeof useChamp<T | T[] | null>>,
    'name' | 'state' | 'handleBlur' | 'handleChange'
  >
  isTiled: boolean
  small: boolean
  exclusives: NonNullable<CheckboxProps<T>['exclusives']>
  isSingleCheckbox: boolean
}) =>
  options.map((option, index) => ({
    id: `${id}-${index}`,
    option,
    isTiled,
    small,
    inputProps: {
      name,
      value: String(option.value),
      checked: isChecked(option, isSingleCheckbox)(state),
      disabled: isPending || option.extra?.disabled,
      onBlur: handleBlur,
      onChange: (e: ChangeEvent<HTMLInputElement>) =>
        handleChange(
          e.target.checked
            ? setValue(option, isSingleCheckbox, exclusives)(state)
            : removeValue(option, isSingleCheckbox)(state),
        ),
      ...option.nativeInputProps,
    },
  }))

const legende = (id: string, legend: ReactNode, hintText: ReactNode) => (
  <legend id={`${id}-legend`} className="fr-fieldset__legend fr-text--regular">
    <span className="fr-label fr-text--medium">{legend}</span>
    {hintText !== undefined && <span className="fr-hint-text">{hintText}</span>}
  </legend>
)

const messagesDuGroupe = (id: string, message: string | undefined) => (
  <div className="fr-messages-group" id={`${id}-messages`}>
    {message !== undefined && (
      <p role="alert" className="fr-message fr-message--error">
        {message}
      </p>
    )}
  </div>
)

const casesSansLegende = <T,>(
  cases: ReturnType<typeof casesDuChamp<T>>,
  classe: string,
  message: string | undefined,
) =>
  cases.map((proprietes) => (
    <Case
      key={proprietes.id}
      {...proprietes}
      className={classe}
      erreur={message}
    />
  ))

export const Checkbox = <T,>({
  isPending,
  legend,
  hintText,
  orientation = 'vertical',
  options,
  isTiled = true,
  small = false,
  exclusives = [],
  className,
  classes,
}: CheckboxProps<T>) => {
  const champ = useChamp<T | T[] | null>()
  const id = `fr-fieldset-checkbox-${useId()}`
  const errors: Error[] = champ.state.meta.errors
  const hasErrors = errors.length > 0 && champ.state.meta.isTouched
  const isSingleCheckbox = options.length === 1
  const message = hasErrors ? errors[0]?.message : undefined
  const classe = classNames(isTiled && 'fr-checkbox-buttons', className)

  const cases = casesDuChamp({
    id,
    champ,
    options,
    isTiled,
    small,
    isPending,
    exclusives,
    isSingleCheckbox,
  })

  if (!legend && isSingleCheckbox) {
    return casesSansLegende(cases, classe, message)
  }

  return (
    <fieldset
      id={id}
      className={classNames(
        'fr-fieldset',
        orientation === 'horizontal' && 'fr-fieldset--inline',
        hasErrors && 'fr-fieldset--error',
        classe,
      )}
      disabled={isPending}
      aria-labelledby={classNames(
        { [`${id}-legend`]: Boolean(legend) },
        `${id}-messages`,
      )}
      role={hasErrors ? 'group' : undefined}
    >
      {legend && legende(id, legend, hintText)}
      <div
        className={classNames(
          'fr-fieldset__content',
          classes?.content,
          hintText ? 'fr-mt-1v' : 'fr-mt-0',
        )}
      >
        {cases.map((proprietes) => (
          <Case key={proprietes.id} {...proprietes} />
        ))}
      </div>
      {messagesDuGroupe(id, message)}
    </fieldset>
  )
}
