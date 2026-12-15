import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/configuration/authentification/serveur'
import { estMain, metadataTitle } from '@/configuration/projet'
import { pageDAccueil } from '@/features/authentification/domain/page-d-accueil'
import {
  inscriptionEnCours,
  RoleDuCompte,
} from '@/features/inscription/domain/inscription-en-cours'
import { lienDuSiteRdv } from '@/features/rdvsp/ui/presenters/liens.presenter'
import { LandingPage } from '@/features/vitrine/ui/pages/LandingPage'

export const metadata: Metadata = {
  title: metadataTitle('Accueil'),
}

const Page = async () => {
  const user = await getSessionUser()
  if (user && !inscriptionEnCours({ ...user, role: RoleDuCompte(user.role) })) {
    redirect(pageDAccueil(user))
    return null
  }

  return <LandingPage lienRdvServicePublic={lienDuSiteRdv(estMain())} />
}

export default Page
