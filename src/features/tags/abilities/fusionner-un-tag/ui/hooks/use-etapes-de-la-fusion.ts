'use client'

import { useCallback, useEffect, useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { useModalVisibility } from '@/libraries/ui/hooks'
import type { DestinationAffichee } from '../../action/rechercher-des-destinations.key'
import { RECHERCHER_DES_DESTINATIONS_ACTION_KEY } from '../../action/rechercher-des-destinations.key'

export type Etape = 'selection' | 'confirmation'

const rechercher =
  (sourceId: string) =>
  async (recherche: string): Promise<{ items: DestinationAffichee[] }> => {
    const resultat = await inject(RECHERCHER_DES_DESTINATIONS_ACTION_KEY)({
      sourceId,
      recherche,
    })
    return { items: resultat.success ? [...resultat.data] : [] }
  }

export const useEtapesDeLaFusion = (
  sourceId: string,
  reinitialiserLeFormulaire: () => void,
  idDeLaModale: string,
) => {
  const [etape, setEtape] = useState<Etape>('selection')
  const [suggestions, setSuggestions] = useState<DestinationAffichee[]>([])

  const reinitialiser = useCallback(() => {
    setEtape('selection')
    reinitialiserLeFormulaire()
  }, [reinitialiserLeFormulaire])

  useModalVisibility(idDeLaModale, { onClosed: reinitialiser })

  useEffect(() => {
    reinitialiser()
    rechercher(sourceId)('').then(({ items }) => setSuggestions(items))
  }, [reinitialiser, sourceId])

  return { etape, setEtape, suggestions, reinitialiser }
}
