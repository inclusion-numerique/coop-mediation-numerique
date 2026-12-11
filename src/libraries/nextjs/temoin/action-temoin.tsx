import { type ReactNode, useState } from 'react'
import { provide } from '../injection'
import type { InjectionKey } from '../injection/types'

const DONNEES_ENVOYEES = 'Données envoyées'

export const ActionTemoin = <TSaisie, TReponse>({
  bind,
  reponse,
  children,
}: {
  bind: InjectionKey<(saisie: TSaisie) => Promise<TReponse>>
  reponse: NoInfer<TReponse>
  children: ReactNode
}) => {
  const [saisies, setSaisies] = useState<readonly TSaisie[]>([])

  provide(bind, async (saisie) => {
    setSaisies((precedentes) => [...precedentes, saisie])
    return reponse
  })

  return (
    <>
      {children}
      <output
        aria-label={DONNEES_ENVOYEES}
        className="fr-display-block fr-text--xs"
      >
        {JSON.stringify(saisies)}
      </output>
    </>
  )
}

export const donneesEnvoyees = (page: {
  getByLabelText: (libelle: string) => HTMLElement
}): unknown => JSON.parse(page.getByLabelText(DONNEES_ENVOYEES).textContent)
