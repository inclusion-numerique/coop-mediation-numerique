'use client'

import { useFieldContext } from '@/libraries/formulaire/form-context'
import {
  RichTextarea as RichTextareaBase,
  RichTextareaProps as RichTextareaBaseProps,
} from '@/libraries/ui/primitives'

type RichTextareaProps = Omit<
  RichTextareaBaseProps,
  'id' | 'name' | 'erreur'
> & {
  isPending: boolean
}

export const RichTextarea = ({
  isPending,
  disabled,
  ...props
}: RichTextareaProps) => {
  const { name, state, handleBlur, handleChange } = useFieldContext<string>()

  const errors: Error[] = state.meta.errors

  return (
    <RichTextareaBase
      id={name}
      name={name}
      value={state.value}
      onBlur={handleBlur}
      onChange={(content: string) => handleChange(content)}
      erreur={errors[0]?.message}
      disabled={isPending || disabled}
      {...props}
    />
  )
}
