import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { getServerUrl } from '@/configuration/projet/serveur'
import { VerificationPage } from '@/features/authentification/abilities/se-connecter/ui/pages/VerificationPage'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: metadataTitle('Connexion - Lien envoyé par e-mail'),
}

const VerifyPage = async () => {
  const user = await getSessionUser()
  if (user) {
    redirect(getServerUrl('/'))
  }

  const email = (await cookies()).get('email-signin')?.value

  return <VerificationPage email={email} />
}

export default VerifyPage
