'use client'

import { useId } from 'react'
import {
  RichTextarea as RichTextareaBase,
  type RichTextareaProps as RichTextareaBaseProps,
} from '@/libraries/ui/primitives'
import { useChamp } from '../hooks/use-champ'

type RichTextareaProps = Omit<RichTextareaBaseProps, 'id' | 'erreur'> & {
  isPending: boolean
}

export const RichTextarea = ({
  isPending,
  disabled,
  ...props
}: RichTextareaProps) => {
  const id = useId()
  const { state, handleBlur, handleChange } = useChamp<string>()

  const errors: Error[] = state.meta.errors

  return (
    <RichTextareaBase
      id={id}
      value={state.value}
      onBlur={handleBlur}
      onChange={(content: string) => handleChange(content)}
      erreur={errors[0]?.message}
      disabled={isPending || disabled}
      {...props}
    />
  )
}
