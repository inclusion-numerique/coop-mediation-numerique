export const MESURES_ENVOYEES = 'Mesures envoyées'

export const mesuresEnvoyees = (page: {
  getByLabelText: (libelle: string) => HTMLElement
}): unknown => JSON.parse(page.getByLabelText(MESURES_ENVOYEES).textContent)
