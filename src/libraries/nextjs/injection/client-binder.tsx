'use client'

import { type ReactNode, useEffect, useRef } from 'react'
import type { ServerActionResult } from '../action/result'
import { provideLazy } from './client'
import type { InjectionKey } from './types'

type ServerAction = (
  ...args: never[]
) => Promise<ServerActionResult<unknown, string>>

export const LiaisonClient = <TBind, TTo extends TBind>({
  bind,
  to,
  children,
}: {
  bind: InjectionKey<TBind>
  to: TTo
  children: ReactNode
}) => {
  const hasProvided = useRef(false)

  if (!hasProvided.current) {
    provideLazy(bind, () => to)
    hasProvided.current = true
  }

  useEffect(() => {
    provideLazy(bind, () => to)
  }, [bind, to])

  return children
}

export const ClientBinder = <TBind, TTo extends TBind>({
  bind,
  to,
  children,
}: {
  bind: InjectionKey<TBind> & (TBind extends ServerAction ? never : unknown)
  to: TTo
  children: ReactNode
}) => (
  <LiaisonClient bind={bind} to={to}>
    {children}
  </LiaisonClient>
)
