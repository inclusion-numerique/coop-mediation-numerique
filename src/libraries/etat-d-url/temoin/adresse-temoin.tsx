import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { type ReactNode, useState } from 'react'

const ADRESSES_ECRITES = 'Adresses écrites'

export const AdresseTemoin = ({
  adresse = '',
  children,
}: {
  adresse?: string
  children: ReactNode
}) => {
  const [ecrites, setEcrites] = useState<readonly string[]>([])

  return (
    <>
      <NuqsTestingAdapter
        searchParams={adresse}
        hasMemory
        onUrlUpdate={({ queryString }) =>
          setEcrites((precedentes) => [...precedentes, queryString])
        }
      >
        {children}
      </NuqsTestingAdapter>
      <output
        aria-label={ADRESSES_ECRITES}
        className="fr-display-block fr-text--xs"
      >
        {JSON.stringify(ecrites)}
      </output>
    </>
  )
}

export const adressesEcrites = (page: {
  getByLabelText: (libelle: string) => HTMLElement
}): unknown => JSON.parse(page.getByLabelText(ADRESSES_ECRITES).textContent)
