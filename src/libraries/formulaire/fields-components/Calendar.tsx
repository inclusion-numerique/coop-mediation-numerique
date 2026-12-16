'use client'

import { useFieldContext } from '@/libraries/formulaire/form-context'
import {
  Calendar as CalendarBase,
  CalendarProps as CalendarBaseProps,
} from '@/libraries/ui/primitives'

type ValuePiece = Date | null
type Value = ValuePiece | [ValuePiece, ValuePiece]

type CalendarProps = Omit<CalendarBaseProps, 'id' | 'name'> & {
  isPending: boolean
}

export const Calendar = ({ isPending, ...props }: CalendarProps) => {
  const { state, handleChange } = useFieldContext<Date | null>()

  const onDateChange = (value: Value) => {
    !value || Array.isArray(value) ? handleChange(null) : handleChange(value)
  }

  const errors: Error[] = state.meta.errors

  return (
    <>
      <CalendarBase
        value={state.value}
        onChange={onDateChange}
        {...(isPending ? { tileDisabled: () => true } : {})}
        {...props}
      />
      {errors.length > 0 && (
        <p role="alert" className="fr-error-text">
          {errors[0]?.message}
        </p>
      )}
    </>
  )
}
