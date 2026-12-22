'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { hrefDeLEquipeDuCoordinateurEnAdministration } from '@/features/equipe/ui/presenters/liens.presenter'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { AJOUTER_UN_MEMBRE_ACTION_KEY } from '../../action/ajouter-un-membre.key'
import type { EquipeAComplementer, MediateurAAjouter } from '../../domain'
import { AJOUTER_UN_MEMBRE_ECHECS } from '../labels/ajouter-un-membre-echecs.labels'

export const useAjoutDuMembre = (
  equipe: EquipeAComplementer,
  choisi: MediateurAAjouter | null,
) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const ajouter = () =>
    demarrer(async () => {
      if (choisi === null) {
        return
      }
      const resultat = await inject(AJOUTER_UN_MEMBRE_ACTION_KEY)({
        utilisateurId: choisi.utilisateurId,
        coordinateurId: equipe.coordinateurId,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: AJOUTER_UN_MEMBRE_ECHECS[resultat.error.code],
        })
        return
      }

      createToast({
        priority: 'success',
        message: `L'utilisateur a été ajouté à l'équipe`,
      })
      router.push(
        hrefDeLEquipeDuCoordinateurEnAdministration(equipe.utilisateurId),
      )
      router.refresh()
    })

  return { enCours, ajouter }
}
