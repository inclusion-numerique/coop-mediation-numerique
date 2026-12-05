export const versLaGestionDesOrganisations = (
  gestionDesOrganisations: string,
): string => `/redirection?url=${encodeURIComponent(gestionDesOrganisations)}`
