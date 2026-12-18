import type {
  ProfilInscription,
  ProfilInscriptionValue,
} from './profil-inscription'

const profilsExigeantUneEmployeuse: ReadonlySet<ProfilInscriptionValue | null> =
  new Set(['Mediateur', 'ConseillerNumerique'])

export const doitRenseignerSonEmployeuse = ({
  profil,
  aUneEmployeuse,
}: {
  readonly profil: ProfilInscription | null
  readonly aUneEmployeuse: boolean
}): boolean => profilsExigeantUneEmployeuse.has(profil) && !aUneEmployeuse
