export const DONNEES_ENVOYEES = 'Données envoyées'

export const donneesEnvoyees = (
  page: { getByLabelText: (libelle: string) => HTMLElement },
  libelle: string = DONNEES_ENVOYEES,
): unknown => JSON.parse(page.getByLabelText(libelle).textContent)
