import { clesDe } from '@/libraries/collections'

export type SelectOption<
  T = string,
  E extends Record<string, unknown> = Record<string, unknown>,
> = {
  label: string
  value: T
  disabled?: boolean
  hidden?: boolean
  hint?: string
  extra?: E
}

export const labelsToOptions = <T extends string>(
  object: Record<T, string>,
  { hints }: { hints?: Partial<Record<T, string>> } = {},
): SelectOption<T>[] =>
  clesDe(object).map((value) => {
    const hint = hints?.[value]
    return hint === undefined
      ? { label: object[value], value }
      : { label: object[value], value, hint }
  })
