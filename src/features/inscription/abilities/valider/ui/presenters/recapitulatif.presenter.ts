import type { ProfilInscriptionValue } from '@/features/inscription/domain/profil-inscription'
import { cheminDeLEtape } from '@/features/inscription/ui/presenters/chemin-de-l-etape.presenter'
import type { EmployeuseAffichee } from '@/features/inscription/ui/presenters/employeuse-affichee.presenter'

const NOMBRE_D_ETAPES_DE_L_INSCRIPTION = 3

type InscritDuRecapitulatif = {
  readonly id: string
  readonly email: string
  readonly name: string | null
  readonly profilInscription: ProfilInscriptionValue | null
  readonly acceptationCgu: Date | null
  readonly isConseillerNumerique: boolean
  readonly mediateur: { readonly id: string } | null
  readonly coordinateur: { readonly id: string } | null
}

type RecapitulatifConsulte<Lieu> = {
  readonly lieuxActivite: readonly Lieu[]
  readonly nombreDeMediateursCoordonnes: number | null
  readonly lieuxImportesLe: Date | null
}

const lienDeRetour = (
  user: InscritDuRecapitulatif,
): ReturnType<typeof cheminDeLEtape> | null => {
  if (user.mediateur) {
    return cheminDeLEtape('lieux-activite')
  }
  return user.profilInscription === 'Coordinateur'
    ? cheminDeLEtape('choisir-role')
    : null
}

const ROLES_DE_CONSEILLER_NUMERIQUE = {
  ConseillerNumerique: 'ConseillerNumerique',
  CoordinateurConseillerNumerique: 'CoordinateurConseillerNumerique',
} as const

const roleDeConseillerNumerique = (
  profil: ProfilInscriptionValue | null,
):
  | (typeof ROLES_DE_CONSEILLER_NUMERIQUE)[keyof typeof ROLES_DE_CONSEILLER_NUMERIQUE]
  | undefined =>
  profil === 'ConseillerNumerique' ||
  profil === 'CoordinateurConseillerNumerique'
    ? ROLES_DE_CONSEILLER_NUMERIQUE[profil]
    : undefined

export const recapitulatifPresente = <Lieu>({
  user,
  employeuse,
  recapitulatif: {
    lieuxActivite,
    nombreDeMediateursCoordonnes,
    lieuxImportesLe,
  },
}: {
  user: InscritDuRecapitulatif
  employeuse: EmployeuseAffichee | null
  recapitulatif: RecapitulatifConsulte<Lieu>
}) => ({
  user,
  structureEmployeuse: employeuse ?? undefined,
  lieuxActivite,
  mediateursCoordonnesCount: nombreDeMediateursCoordonnes,
  backHref: lienDeRetour(user),
  mustAcceptCgu: !user.acceptationCgu,
  canCancelInscription:
    user.profilInscription !== 'CoordinateurConseillerNumerique',
  conseillerNumeriqueRole: roleDeConseillerNumerique(user.profilInscription),
  showConseillerNumeriqueSupportLink:
    user.profilInscription === 'CoordinateurConseillerNumerique',
  showInscriptionSteps:
    user.profilInscription === 'Mediateur' ||
    (user.profilInscription === 'ConseillerNumerique' && !lieuxImportesLe)
      ? NOMBRE_D_ETAPES_DE_L_INSCRIPTION
      : null,
})

export type RecapitulatifPageData = Omit<
  ReturnType<typeof recapitulatifPresente>,
  'lieuxActivite'
>
