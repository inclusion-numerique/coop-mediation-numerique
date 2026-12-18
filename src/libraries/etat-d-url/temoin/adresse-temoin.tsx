import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { type ReactNode, useState } from 'react'

import { ADRESSES_ECRITES } from './adresses-ecrites'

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
