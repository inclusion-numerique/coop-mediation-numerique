import { type ReactNode, useState } from 'react'
import { provide } from '../injection'
import type { InjectionKey } from '../injection/types'
import { DONNEES_ENVOYEES } from './donnees-envoyees'

export const ActionTemoin = <TSaisie, TReponse>({
  bind,
  reponse,
  libelle = DONNEES_ENVOYEES,
  children,
}: {
  bind: InjectionKey<(saisie: TSaisie) => Promise<TReponse>>
  reponse: NoInfer<TReponse>
  libelle?: string
  children: ReactNode
}) => {
  const [saisies, setSaisies] = useState<readonly TSaisie[]>([])

  provide(bind, (saisie) => {
    setSaisies((precedentes) => [...precedentes, saisie])
    return Promise.resolve(reponse)
  })

  return (
    <>
      {children}
      <output aria-label={libelle} className="fr-display-block fr-text--xs">
        {JSON.stringify(saisies)}
      </output>
    </>
  )
}
