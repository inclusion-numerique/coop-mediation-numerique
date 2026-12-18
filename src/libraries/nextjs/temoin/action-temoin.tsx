import { type ReactNode, useState } from 'react'
import { provide } from '../injection'
import type { InjectionKey } from '../injection/types'

const DONNEES_ENVOYEES = 'Données envoyées'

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

export const donneesEnvoyees = (
  page: { getByLabelText: (libelle: string) => HTMLElement },
  libelle: string = DONNEES_ENVOYEES,
): unknown => JSON.parse(page.getByLabelText(libelle).textContent)
