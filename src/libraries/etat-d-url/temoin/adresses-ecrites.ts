export const ADRESSES_ECRITES = 'Adresses écrites'

export const adressesEcrites = (page: {
  getByLabelText: (libelle: string) => HTMLElement
}): unknown => JSON.parse(page.getByLabelText(ADRESSES_ECRITES).textContent)
