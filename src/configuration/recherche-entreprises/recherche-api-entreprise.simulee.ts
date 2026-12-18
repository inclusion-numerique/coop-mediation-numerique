import type {
  MatchingEtablissement,
  RechercheApiEntrepriseQueryParams,
  RechercheApiResponse,
  UniteLegale,
} from '@/libraries/recherche-entreprises'

/**
 * Doublure de l'API Recherche d'entreprises pour les parcours e2e.
 *
 * L'inscription résout le SIRET de l'utilisateur au rendu de la page
 * `initialiser`, pour en déduire son employeuse. Or l'API rend `null` en cas
 * d'erreur — délibérément, l'inscription ne doit pas échouer parce qu'un
 * service public est lent — si bien qu'une indisponibilité se traduit par une
 * employeuse silencieusement absente. En e2e, cela rendait le parcours
 * médiateur rouge ou vert selon la forme de l'API ce jour-là.
 *
 * Les valeurs ci-dessous sont celles que l'API rend réellement pour ces deux
 * SIRET : la doublure ne raconte pas une histoire différente de la production,
 * elle la raconte de façon reproductible.
 */

const etablissementSegur = {
  activite_principale: '84.12Z',
  adresse: '20 AVENUE DE SEGUR 75007 PARIS',
  code_postal: '75007',
  commune: '75107',
  est_siege: true,
  etat_administratif: 'A',
  libelle_commune: 'PARIS',
} satisfies Omit<MatchingEtablissement, 'siret'>

const uniteLegale = ({
  siren,
  nomComplet,
  raisonSociale,
  natureJuridique,
  activitePrincipale,
  siret,
}: {
  siren: string
  nomComplet: string
  raisonSociale: string
  natureJuridique: string
  activitePrincipale: string
  siret: string
}): UniteLegale => ({
  siren,
  nom_complet: nomComplet,
  nom_raison_sociale: raisonSociale,
  nature_juridique: natureJuridique,
  matching_etablissements: [
    { ...etablissementSegur, activite_principale: activitePrincipale, siret },
  ],
})

/** Les seuls SIRET que les fixtures e2e exercent. */
const uniteLegaleParSiret: Record<string, UniteLegale> = {
  // `previewBranchAuthFallbacks.anctSiret`, porté par les médiateurs et
  // coordinateurs d'inscription.
  '13002603200016': uniteLegale({
    siren: '130026032',
    nomComplet: 'AGENCE NATIONALE DE LA COHESION DES TERRITOIRES (ANCT)',
    raisonSociale: 'AGENCE NATIONALE DE LA COHESION DES TERRITOIRES',
    natureJuridique: '7389',
    activitePrincipale: '84.12Z',
    siret: '13002603200016',
  }),
  // `structureEmployeuseSiret`, la structure employeuse de fixture.
  '13002526500013': uniteLegale({
    siren: '130025265',
    nomComplet: 'DIRECTION INTERMINISTERIELLE DU NUMERIQUE (DINUM)',
    raisonSociale: 'DIRECTION INTERMINISTERIELLE DU NUMERIQUE',
    natureJuridique: '7120',
    activitePrincipale: '84.11Z',
    siret: '13002526500013',
  }),
}

const reponse = (results: UniteLegale[]): RechercheApiResponse => ({
  results,
  total_results: results.length,
})

/**
 * Un SIRET inconnu rend zéro résultat plutôt qu'une erreur : c'est ce que fait
 * l'API pour une recherche qui n'aboutit pas, et ça garde la doublure honnête
 * sur le cas « structure introuvable » que les parcours doivent savoir tenir.
 */
export const rechercheApiEntrepriseSimulee = ({
  q,
}: RechercheApiEntrepriseQueryParams): RechercheApiResponse => {
  const trouvee = uniteLegaleParSiret[q.trim()]

  return reponse(trouvee ? [trouvee] : [])
}
