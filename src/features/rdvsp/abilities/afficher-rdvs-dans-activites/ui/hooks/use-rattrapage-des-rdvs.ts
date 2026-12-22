'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { RATTRAPER_RDVS_SANS_WEBHOOK_ACTION_KEY } from '@/features/rdvsp/action/rattraper-rdvs-sans-webhook.key'
import { inject } from '@/libraries/nextjs/injection'

export const useRattrapageDesRdvs = (syncDataOnLoad: boolean): boolean => {
  const router = useRouter()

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

  return synchronisationEnCours
}
