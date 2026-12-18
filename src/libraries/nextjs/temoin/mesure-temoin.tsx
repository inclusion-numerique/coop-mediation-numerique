import { type ReactNode, useState } from 'react'
import { provide } from '../injection'
import { MESURER_KEY, type Mesure } from '../mesure/mesure'

const MESURES_ENVOYEES = 'Mesures envoyées'

export const MesureTemoin = ({ children }: { children: ReactNode }) => {
  const [mesures, setMesures] = useState<readonly Mesure[]>([])

  provide(MESURER_KEY, (mesure) => {
    setMesures((precedentes) => [...precedentes, mesure])
  })

  return (
    <>
      {children}
      <output
        aria-label={MESURES_ENVOYEES}
        className="fr-display-block fr-text--xs"
      >
        {JSON.stringify(mesures)}
      </output>
    </>
  )
}

export const mesuresEnvoyees = (page: {
  getByLabelText: (libelle: string) => HTMLElement
}): unknown => JSON.parse(page.getByLabelText(MESURES_ENVOYEES).textContent)
