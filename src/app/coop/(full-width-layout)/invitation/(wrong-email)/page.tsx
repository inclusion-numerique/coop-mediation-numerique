import type { Metadata } from 'next'
import { authenticateUser } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { MauvaiseAdresseDeCourrielPage } from '@/features/equipe/abilities/consulter-une-invitation/ui/pages/MauvaiseAdresseDeCourrielPage'

export const metadata: Metadata = {
  title: metadataTitle('Invitation envoyée à une autre adresse'),
}

const Page = async () => {
  const user = await authenticateUser()

  return <MauvaiseAdresseDeCourrielPage email={user.email} />
}

export default Page
