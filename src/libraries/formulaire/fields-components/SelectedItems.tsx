'use client'

import type { ReactNode } from 'react'
import {
  SelectedItems as SelectedItemsBase,
  type SelectedItemsProps as SelectedItemsBaseProps,
} from '@/libraries/ui/primitives'
import { useFieldContext } from '../form-context'

export type SelectedItemProps<T> = Omit<SelectedItemsBaseProps<T>, 'values'>

export const SelectedItems = <T,>({
  ...props
}: SelectedItemProps<T>): ReactNode => {
  const { state, setValue } = useFieldContext<T[] | undefined>()

  return (
    <SelectedItemsBase<T>
      values={state.value ?? []}
      onClick={(valueToRemove: T) => (): void => {
        setValue(
          (state.value ?? []).filter(
            (value: T): boolean => value !== valueToRemove,
          ),
        )
      }}
      {...props}
    />
  )
}
