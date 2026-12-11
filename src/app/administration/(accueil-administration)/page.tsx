import { redirect } from 'next/navigation'
import { authenticateAdmin } from '@/configuration/authentification/serveur'

const Page = async () => {
  await authenticateAdmin()
  redirect('/administration/utilisateurs')
  return null
}

export default Page
