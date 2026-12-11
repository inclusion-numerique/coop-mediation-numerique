import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { authenticateMediateurOrCoordinateur } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { hrefDuReseau } from '@/features/mon-reseau/ui/presenters/liens.presenter'
import {
  DEPARTEMENT_PAR_DEFAUT,
  getUserDepartement,
} from '@/libraries/departement'

export const metadata: Metadata = {
  title: metadataTitle('Mon réseau'),
}

const Page = async () => {
  const user = await authenticateMediateurOrCoordinateur()

  redirect(
    hrefDuReseau(getUserDepartement(user)?.code ?? DEPARTEMENT_PAR_DEFAUT),
  )
}

export default Page
