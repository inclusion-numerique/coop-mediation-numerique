import type {
  ProfilInscription,
  ProfilInscriptionValue,
} from './profil-inscription'

const profilsExigeantUneEmployeuse: ReadonlySet<ProfilInscriptionValue> =
  new Set(['Mediateur', 'ConseillerNumerique'])

export const doitRenseignerSonEmployeuse = ({
  profil,
  aUneEmployeuse,
}: {
  readonly profil: ProfilInscription | null
  readonly aUneEmployeuse: boolean
}): boolean =>
  profil !== null && profilsExigeantUneEmployeuse.has(profil) && !aUneEmployeuse
