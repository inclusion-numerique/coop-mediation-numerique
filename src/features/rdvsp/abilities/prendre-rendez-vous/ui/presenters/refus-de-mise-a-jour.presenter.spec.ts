import { describe, expect, it } from 'vitest'
import { avertissementDesRefus } from './refus-de-mise-a-jour.presenter'

describe('avertissement des refus de mise à jour', () => {
  it('n’avertit pas sans refus', () => {
    expect(avertissementDesRefus([])).toBeNull()
  })

  it('ne répète pas un même message pour deux refus qui le partagent', () => {
    expect(avertissementDesRefus(['rdvIndisponible', 'ficheIllisible'])).toBe(
      'Le rendez-vous est demandé. Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
    )
  })

  it('sépare d’une espace les messages de plusieurs refus', () => {
    expect(
      avertissementDesRefus(['emailDejaConfirme', 'rdvIndisponible']),
    ).toBe(
      'Le rendez-vous est demandé. L’e-mail n’a pas pu être mis à jour chez RDV Service Public : l’usager s’est déjà connecté avec le sien. Les informations du bénéficiaire n’ont pas pu être mises à jour chez RDV Service Public pour le moment.',
    )
  })
})
