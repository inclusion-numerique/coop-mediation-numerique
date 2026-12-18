import { describe, expect, it } from 'vitest'
import {
  hrefDeCreationDuBeneficiaire,
  hrefDeLActivite,
  hrefDesAccompagnementsDuBeneficiaire,
  hrefDuBeneficiaire,
} from './liens.presenter'

const BENEFICIAIRE = 'e0000000-0000-4000-8000-000000000001'
const RETOUR = '/coop/mes-activites?types=individuel&page=2'

const adresse = (href: string) => new URL(href, 'https://coop.test')

describe('liens des activités', () => {
  it('mènent au détail d’une activité selon son type', () => {
    expect(hrefDeLActivite('collectif', 'a1')).toBe(
      '/coop/mes-activites/cra/collectif/a1',
    )
  })

  it('mènent au bénéficiaire en gardant l’adresse de retour entière', () => {
    expect(
      adresse(hrefDuBeneficiaire(BENEFICIAIRE, RETOUR)).searchParams.get(
        'retour',
      ),
    ).toBe(RETOUR)
  })

  it('mènent au bénéficiaire par son identifiant', () => {
    expect(adresse(hrefDuBeneficiaire(BENEFICIAIRE, RETOUR)).pathname).toBe(
      `/coop/mes-beneficiaires/${BENEFICIAIRE}`,
    )
  })

  it('mènent aux accompagnements du bénéficiaire', () => {
    expect(hrefDesAccompagnementsDuBeneficiaire(BENEFICIAIRE)).toBe(
      `/coop/mes-beneficiaires/${BENEFICIAIRE}/accompagnements`,
    )
  })

  it('mènent à la création d’un bénéficiaire en gardant l’adresse de retour entière', () => {
    expect(
      adresse(
        hrefDeCreationDuBeneficiaire(RETOUR, { duree: 45 }),
      ).searchParams.get('retour'),
    ).toBe(RETOUR)
  })

  it('mènent à la création d’un bénéficiaire avec la saisie en cours', () => {
    expect(
      adresse(
        hrefDeCreationDuBeneficiaire(RETOUR, { duree: 45 }),
      ).searchParams.has('cra'),
    ).toBe(true)
  })
})
