'use client'

import { useRouter } from 'next/navigation'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { RATTRAPER_RDVS_SANS_WEBHOOK_ACTION_KEY } from '@/features/rdvsp/action/rattraper-rdvs-sans-webhook.key'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { RDVServicePublicLogo } from '@/libraries/pictograms/services'
import { Spinner } from '@/libraries/ui/components'
import { createToast } from '@/libraries/ui/toast'
import { AFFICHER_RDVS_DANS_ACTIVITES_ACTION_KEY } from '../../action/afficher-rdvs-dans-activites.key'
import { AFFICHER_RDVS_DANS_ACTIVITES_ECHECS } from '../labels/afficher-rdvs-dans-activites-echecs.labels'

const AfficherLesRdvs = ({
  affiches,
  syncDataOnLoad,
  sansLesFiltresDesRendezVous,
}: {
  affiches: boolean
  syncDataOnLoad: boolean
  sansLesFiltresDesRendezVous: string
}) => {
  const router = useRouter()

  const [value, setValue] = useState(affiches)

  const [synchronisationEnCours, setSynchronisationEnCours] = useState(false)

  const rattrapageLance = useRef(false)

  useEffect(() => {
    if (!syncDataOnLoad || rattrapageLance.current) {
      return
    }

    rattrapageLance.current = true
    setSynchronisationEnCours(true)

    inject(RATTRAPER_RDVS_SANS_WEBHOOK_ACTION_KEY)().then((resultat) => {
      setSynchronisationEnCours(false)

      if (resultat.success && resultat.data.changements > 0) {
        router.refresh()
      }
    })
  }, [syncDataOnLoad, router])

  const onChange = async (option: ChangeEvent<HTMLInputElement>) => {
    const afficher = option.target.checked
    setValue(afficher)

    const resultat = await inject(AFFICHER_RDVS_DANS_ACTIVITES_ACTION_KEY)({
      afficher,
    })

    if (!resultat.success) {
      setValue(!afficher)
      createToast({
        priority: 'error',
        message: AFFICHER_RDVS_DANS_ACTIVITES_ECHECS[resultat.error.code],
      })
      return
    }

    router.replace(routeConstruite(sansLesFiltresDesRendezVous), {
      scroll: false,
    })

    router.refresh()
  }

  const id = 'include-rdvs-in-activites-list'

  return (
    <div className="fr-flex fr-align-items-center fr-flex-gap-2v">
      {synchronisationEnCours && (
        <div className="fr-flex fr-align-items-center fr-flex-gap-2v">
          <Spinner
            size="small"
            inline
            className="fr-text-mention--grey fr-mb-0"
          />
          <span className="fr-text--xs fr-text-mention--grey fr-mb-0 fr-mr-4v">
            Synchronisation des rendez-vous
          </span>
        </div>
      )}
      <div className="fr-flex fr-align-items-center fr-flex-gap-2v">
        <div className="fr-checkbox-group fr-checkbox-group--sm">
          <input
            type="checkbox"
            id={id}
            name={id}
            checked={value}
            onChange={onChange}
          />
          <label className="fr-label fr-whitespace-nowrap" htmlFor={id}>
            Voir les RDVs{' '}
            <span
              className="fr-background-alt--blue-france fr-p-1v fr-border-radius--8 fr-flex fr-ml-2v"
              aria-hidden
            >
              <RDVServicePublicLogo
                className="fr-display-block"
                height={16}
                width={16}
              />
            </span>
          </label>
        </div>
      </div>
    </div>
  )
}

export default AfficherLesRdvs
