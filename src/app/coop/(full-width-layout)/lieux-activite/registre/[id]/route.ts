import { notFound, redirect } from 'next/navigation'
import {
  estCoordinateur,
  estMediateur,
} from '@/features/authentification/domain/profils-d-utilisateur'
import { authenticateUser } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { retrouverUnLieuDuRegistre } from '@/features/lieux-activite/abilities/retrouver-un-lieu-du-registre/implementations/prisma/retrouver-un-lieu-du-registre.query'
import { IdentifiantAuRegistre } from '@/features/lieux-activite/domain/identifiants/identifiant-au-registre'
import { hrefDuLieu } from '@/features/lieux-activite/ui/presenters/href-du-lieu.presenter'

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const { id } = await params
  const identifiant = IdentifiantAuRegistre.safe(id)

  if (identifiant === null) notFound()

  const user = await authenticateUser(
    `/connexion?suivant=/coop/lieux-activite/registre/${identifiant}`,
  )

  if (!estMediateur(user) && !estCoordinateur(user)) redirect('/coop')

  const lieu = await retrouverUnLieuDuRegistre(identifiant)

  redirect(lieu === null ? '/coop/lieux-activite/ajouter' : hrefDuLieu(lieu))
}
