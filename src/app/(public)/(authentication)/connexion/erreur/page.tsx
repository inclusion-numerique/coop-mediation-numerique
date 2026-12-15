import type { Metadata } from 'next'
import { metadataTitle } from '@/configuration/projet'
import { ErreurDeConnexionPage } from '@/features/authentification/abilities/se-connecter/ui/pages/ErreurDeConnexionPage'

export const metadata: Metadata = {
  title: metadataTitle('Erreur de connexion'),
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

const ErrorPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) => {
  const { error } = await searchParams
  return <ErreurDeConnexionPage error={error} />
}

export default ErrorPage
