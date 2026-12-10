import { notFound, redirect } from 'next/navigation'
import { authenticateMediateurOrCoordinateur } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { retrouverUnLieuDuRegistre } from '@/features/lieux-activite/abilities/retrouver-un-lieu-du-registre/implementations/prisma/retrouver-un-lieu-du-registre.query'
import { IdentifiantAuRegistre } from '@/features/lieux-activite/domain/identifiants/identifiant-au-registre'
import { hrefDuLieu } from '@/features/lieux-activite/ui/presenters/href-du-lieu.presenter'

const LieuDuRegistrePage = async ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  const { id } = await params
  const identifiant = IdentifiantAuRegistre.safe(id)

  if (identifiant === null) notFound()

  await authenticateMediateurOrCoordinateur(
    `/connexion?suivant=/coop/lieux-activite/registre/${identifiant}`,
  )

  const lieu = await retrouverUnLieuDuRegistre(identifiant)

  redirect(lieu === null ? '/coop/lieux-activite/ajouter' : hrefDuLieu(lieu))
}

export default LieuDuRegistrePage
