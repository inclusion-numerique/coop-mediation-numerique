'use client'

import { type ReactNode, useMemo } from 'react'
import { avecRepliReseau } from '../action/repli-reseau'
import type { ServerActionResult } from '../action/result'
import { avecMesureDesEchecs } from '../mesure/avec-mesure-des-echecs'
import { mesurer } from '../mesure/mesure'
import { LiaisonClient } from './client-binder'
import type { InjectionKey } from './types'

export const ActionBinder = <
  TArgs extends unknown[],
  TSuccess,
  TCode extends string,
>({
  bind,
  to,
  children,
}: {
  bind: InjectionKey<
    (...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>
  >
  to: NoInfer<(...args: TArgs) => Promise<ServerActionResult<TSuccess, TCode>>>
  children: ReactNode
}) => {
  const action = useMemo(
    () => avecMesureDesEchecs(avecRepliReseau(to), mesurer),
    [to],
  )

  return (
    <LiaisonClient bind={bind} to={action}>
      {children}
    </LiaisonClient>
  )
}
