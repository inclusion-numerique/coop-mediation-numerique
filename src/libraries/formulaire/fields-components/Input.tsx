import {
  ChangeEvent,
  DetailedHTMLProps,
  HTMLInputTypeAttribute,
  LabelHTMLAttributes,
} from 'react'
import { useFieldContext } from '@/libraries/formulaire/form-context'
import {
  Input as DsfrInput,
  InputProps as DsfrInputProps,
} from '@/libraries/ui/primitives'

export type InputProps = Omit<DsfrInputProps, 'name'> & {
  isPending: boolean
  isConnected?: boolean | undefined
}

const valeurNumerique = (saisie: string): number | undefined =>
  saisie === '' ? undefined : Number(saisie)

const valeurSaisie = (
  type: HTMLInputTypeAttribute | undefined,
  saisie: string,
): string | number | undefined =>
  type === 'number' ? valeurNumerique(saisie) : saisie

export const Input = ({
  isPending,
  isConnected = true,
  label,
  textArea = false,
  nativeTextAreaProps,
  nativeInputProps,
  nativeLabelProps,
  classes,
  ...props
}: InputProps) => {
  const { name, state, handleBlur, handleChange } = useFieldContext<
    string | number | undefined
  >()
  const errors: Error[] = state.meta.errors
  const hasErrors = errors.length > 0

  const nativeConnectedProps = textArea
    ? {
        textArea: true as const,
        nativeTextAreaProps: {
          name,
          value: state.value ?? '',
          onBlur: handleBlur,
          onChange: (e: ChangeEvent<HTMLTextAreaElement>) =>
            handleChange(e.target.value),
          ...nativeTextAreaProps,
        },
        nativeLabelProps: nativeLabelProps as
          | DetailedHTMLProps<
              LabelHTMLAttributes<HTMLTextAreaElement>,
              HTMLTextAreaElement
            >
          | undefined,
      }
    : {
        textArea: false as const,
        nativeInputProps: {
          name,
          value: state.value ?? '',
          onBlur: handleBlur,
          onChange: (e: ChangeEvent<HTMLInputElement>) =>
            handleChange(valeurSaisie(nativeInputProps?.type, e.target.value)),
          ...nativeInputProps,
        },
        nativeLabelProps: nativeLabelProps as
          | DetailedHTMLProps<
              LabelHTMLAttributes<HTMLInputElement>,
              HTMLInputElement
            >
          | undefined,
      }

  const nativeDisconnectedProps = textArea
    ? {
        textArea: true as const,
        nativeTextAreaProps,
        nativeLabelProps: nativeLabelProps as
          | DetailedHTMLProps<
              LabelHTMLAttributes<HTMLTextAreaElement>,
              HTMLTextAreaElement
            >
          | undefined,
      }
    : {
        textArea: false as const,
        nativeInputProps,
        nativeLabelProps: nativeLabelProps as
          | DetailedHTMLProps<
              LabelHTMLAttributes<HTMLInputElement>,
              HTMLInputElement
            >
          | undefined,
      }

  return isConnected ? (
    <DsfrInput
      state={hasErrors ? 'error' : undefined}
      stateRelatedMessage={hasErrors ? errors[0]?.message : undefined}
      label={label}
      id={name}
      disabled={isPending ?? props.disabled}
      classes={{
        ...classes,
        label: classes?.label ?? 'fr-text--medium fr-mb-1v',
      }}
      {...nativeConnectedProps}
      {...props}
    />
  ) : (
    <DsfrInput
      state={hasErrors ? 'error' : undefined}
      stateRelatedMessage={hasErrors ? errors[0]?.message : undefined}
      label={label}
      disabled={isPending ?? props.disabled}
      classes={{
        ...classes,
        label: classes?.label ?? 'fr-text--medium fr-mb-1v',
      }}
      {...nativeDisconnectedProps}
      {...props}
    />
  )
}
