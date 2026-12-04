const IDENTITE_PROCONNECT = 'https://identite.proconnect.gouv.fr'

const identiteParFederation: Readonly<Record<string, string>> = {
  'fca.integ01.dev-agentconnect.fr':
    'https://identite-sandbox.proconnect.gouv.fr',
}

export const gestionDesOrganisations = (federation: string): string =>
  `${identiteParFederation[federation] ?? IDENTITE_PROCONNECT}/manage-organizations`
