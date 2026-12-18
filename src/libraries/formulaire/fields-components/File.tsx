import {
  Upload as DsfrUpload,
  type UploadProps as DsfrUploadProps,
} from '@codegouvfr/react-dsfr/Upload'
import type { ChangeEvent } from 'react'
import { useChamp } from '../hooks/use-champ'

type FileProps = Omit<DsfrUploadProps, 'state' | 'stateRelatedMessage'> & {
  isPending: boolean
  accept?: string | undefined
}

export const File = ({
  isPending,
  accept,
  disabled,
  nativeInputProps,
  ...props
}: FileProps) => {
  const { name, state, handleBlur, handleChange } = useChamp<
    globalThis.File | undefined
  >()
  const errors: Error[] = state.meta.errors
  const hasErrors = errors.length > 0
  const message = hasErrors ? errors[0]?.message : undefined

  return (
    <DsfrUpload
      state={hasErrors ? 'error' : 'default'}
      {...(message === undefined
        ? {}
        : { stateRelatedMessage: <span role="alert">{message}</span> })}
      disabled={isPending || (disabled ?? false)}
      {...props}
      nativeInputProps={{
        name,
        'aria-invalid': hasErrors || undefined,
        accept,
        onBlur: handleBlur,
        onChange: (event: ChangeEvent<HTMLInputElement>) =>
          handleChange(event.target.files?.[0]),
        ...nativeInputProps,
      }}
    />
  )
}
