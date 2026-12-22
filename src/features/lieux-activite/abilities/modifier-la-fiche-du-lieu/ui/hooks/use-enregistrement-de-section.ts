'use client'

import { useRef } from 'react'
import {
  type MesureDesLieux,
  mesureDeLaModification,
} from '@/features/lieux-activite/ui/presenters/mesures-des-lieux.presenter'
import { avecRepliReseau, type ServerActionResult } from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import type { ModifierLaFicheDuLieuSaisie } from '../../action/modifier-la-fiche-du-lieu.validation'
import type { EchecDeModifierLaFicheDuLieu } from '../../domain/errors'
import { MODIFIER_LA_FICHE_DU_LIEU_ECHECS } from '../labels/modifier-la-fiche-du-lieu-echecs.labels'

const mesurerLesLieux: Mesurer<MesureDesLieux> = mesurer

export type EnregistrerUneSection = (
  saisie: ModifierLaFicheDuLieuSaisie,
) => Promise<ServerActionResult<unknown, EchecDeModifierLaFicheDuLieu['_tag']>>

export const useEnregistrementDeSection = (
  id: string,
  enregistrer: EnregistrerUneSection,
) => {
  const accepte = useRef(true)

  const soumettre = async (
    modification: ModifierLaFicheDuLieuSaisie['modification'],
  ) => {
    const resultat = await avecRepliReseau(enregistrer)({ id, modification })
    accepte.current = resultat.success
    if (resultat.success) {
      mesurerLesLieux(mesureDeLaModification(modification.section))
    }

    createToast(
      resultat.success
        ? {
            priority: 'success',
            message: 'Le lieu d’activité a bien été modifié.',
          }
        : {
            priority: 'error',
            message: MODIFIER_LA_FICHE_DU_LIEU_ECHECS[resultat.error.code],
          },
    )
  }

  return { soumettre, estEnregistree: () => accepte.current }
}
