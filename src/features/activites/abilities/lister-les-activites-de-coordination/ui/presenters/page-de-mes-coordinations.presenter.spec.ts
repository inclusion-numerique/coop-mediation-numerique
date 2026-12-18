import { describe, expect, it } from 'vitest'
import {
  type CriteresDesCoordinations,
  Effectif,
  NomDeTag,
  TagId,
  TypeDActiviteDeCoordination,
} from '../../../../domain'
import { mesActivitesDeCoordination } from './page-de-mes-coordinations.presenter'

const TAG = TagId('f0000000-0000-4000-8000-000000000001')

const sansCritere: CriteresDesCoordinations = {
  periode: null,
  types: [],
  tags: [],
}

const page = (criteres: CriteresDesCoordinations) =>
  mesActivitesDeCoordination({
    coordinateurId: '9e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f',
    parametres: { lignes: '20', types: 'Animation', ordre: 'asc' },
    criteres,
    timezone: 'Europe/Paris',
    aussiMediateur: true,
    lectures: {
      activites: async () => ({
        activites: [],
        total: Effectif(4),
        pages: Effectif(1),
      }),
      options: async () => ({
        tags: [{ id: TAG, nom: NomDeTag('Rentrée') }],
        periodeCouverte: null,
      }),
    },
  })

describe('mes activités de coordination', () => {
  it('donne le total des activités listées', async () => {
    expect((await page(sansCritere)).total).toBe(4)
  })

  it('présente la page à partir des lectures', async () => {
    expect((await page(sansCritere)).page).toMatchObject({
      sousTitre: 'Coordination',
      options: { tags: [{ value: TAG, label: 'Rentrée' }] },
      liste: { titre: '4 activités enregistrées', total: 4 },
      filtre: false,
      pagination: { lignes: '20', types: 'Animation' },
      lignesParPage: 20,
    })
  })

  it('reconnaît une liste filtrée', async () => {
    expect(
      (
        await page({
          ...sansCritere,
          types: [TypeDActiviteDeCoordination('Animation')],
        })
      ).page.filtre,
    ).toBe(true)
  })
})
