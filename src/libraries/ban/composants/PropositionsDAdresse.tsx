'use client'

import { type ComponentProps, useEffect } from 'react'
import { useChamp } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'
import { SERVICE_ADRESSE_INDISPONIBLE } from '../api-adresse'
import type { EtatDuService } from '../suggestions-d-adresses'
import { messageDeLaRecherche } from './message-de-la-recherche'
import { signalerLIndisponibilite } from './signaler-l-indisponibilite'

export type ProprietesDesPropositions<T> = ComponentProps<typeof Options<T>> & {
  payload: EtatDuService
  inputValue: string
}

export const PropositionsDAdresse = <T,>({
  payload: { indisponible },
  inputValue,
  ...options
}: ProprietesDesPropositions<T>) => {
  const { state } = useChamp<T | null | undefined>()

  useEffect(() => {
    if (indisponible !== undefined) {
      signalerLIndisponibilite(indisponible)
    }
  }, [indisponible])

  const message = messageDeLaRecherche({
    saisie: inputValue,
    choisie: state.value != null,
    ouverte: options.isOpen === true,
    quittee: state.meta.isBlurred,
    indisponible: indisponible !== undefined,
  })

  return (
    <>
      <Options {...options} showEmpty={indisponible !== undefined}>
        {indisponible === undefined ? null : (
          <p className="fr-mb-0">{SERVICE_ADRESSE_INDISPONIBLE}</p>
        )}
      </Options>
      <p
        role="status"
        className={
          message === ''
            ? 'fr-sr-only'
            : 'fr-message fr-message--warning fr-mt-2v'
        }
      >
        {message}
      </p>
    </>
  )
}
