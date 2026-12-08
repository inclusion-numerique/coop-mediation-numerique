import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fusionnerBeneficiairesAction } from '@/app/_actions/beneficiaire/fusionner-beneficiaires.action'
import { metadataTitle } from '@/configuration/projet'
import { getSessionUser } from '@/features/authentification/middlewares/with-utilisateur-de-la-session'
import { FUSIONNER_DES_BENEFICIAIRES_KEY } from '@/features/beneficiaire/abilities/detecter-doublons/action/fusionner-des-beneficiaires.key'
import { detecterDoublons } from '@/features/beneficiaire/abilities/detecter-doublons/implementations/prisma/index'
import BeneficiairesDoublonsPage from '@/features/beneficiaire/abilities/detecter-doublons/ui/pages/BeneficiairesDoublonsPage'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { ActionBinder } from '@/libraries/nextjs/injection'

export const metadata: Metadata = {
  title: metadataTitle('Mes bénéficiaires - Doublons'),
}

const Page = async () => {
  const user = await getSessionUser()
  if (!user) {
    notFound()
  }

  const data = user.mediateur
    ? await detecterDoublons({ mediateurId: MediateurId(user.mediateur.id) })
    : { count: 0, duplicates: [] }

  return (
    <ActionBinder
      bind={FUSIONNER_DES_BENEFICIAIRES_KEY}
      to={fusionnerBeneficiairesAction}
    >
      <BeneficiairesDoublonsPage data={data} />
    </ActionBinder>
  )
}

export default Page
