import {
  type CriteresDExposition,
  IdentifiantConseillerNumerique,
  IdentifiantDataspace,
  SelectionDesConseillers,
  SelectionDesSupprimes,
} from '../../domain'

type Drapeau = '0' | '1'

const identifiants =
  <T>(lire: (valeur: string) => T | null) =>
  (valeurs: readonly string[] | undefined): readonly T[] =>
    (valeurs ?? []).flatMap((valeur) => {
      const identifiant = lire(valeur)
      return identifiant === null ? [] : [identifiant]
    })

const SEULS_OU_EXCLUS = { '1': 'Seuls', '0': 'Exclus' } as const

const supprimesSelon = (drapeau: Drapeau | undefined): SelectionDesSupprimes =>
  SelectionDesSupprimes(
    drapeau === undefined ? 'Inclus' : SEULS_OU_EXCLUS[drapeau],
  )

const conseillersSelon = (
  drapeau: Drapeau | undefined,
): SelectionDesConseillers =>
  SelectionDesConseillers(
    drapeau === undefined ? 'Indifferent' : SEULS_OU_EXCLUS[drapeau],
  )

export const criteresDExposition = ({
  soft_deleted,
  conseiller_numerique,
  conseiller_numerique_id_pg,
  dataspace_id,
}: {
  readonly soft_deleted?: Drapeau | undefined
  readonly conseiller_numerique?: Drapeau | undefined
  readonly conseiller_numerique_id_pg?: readonly string[] | undefined
  readonly dataspace_id?: readonly string[] | undefined
}): CriteresDExposition => ({
  supprimes: supprimesSelon(soft_deleted),
  conseillersNumeriques: conseillersSelon(conseiller_numerique),
  identifiantsConseillerNumerique: identifiants(
    IdentifiantConseillerNumerique.safe,
  )(conseiller_numerique_id_pg),
  identifiantsDataspace: identifiants(IdentifiantDataspace.safe)(dataspace_id),
})
