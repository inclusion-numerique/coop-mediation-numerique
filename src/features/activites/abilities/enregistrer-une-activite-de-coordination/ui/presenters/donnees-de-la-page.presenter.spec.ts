import { describe, expect, it } from 'vitest'
import type { TagDuCra } from '../../../../action/rechercher-des-tags.key'
import { donneesDeLaPage } from './donnees-de-la-page.presenter'

const COORDINATEUR = 'c0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

const badge = { libelle: 'Personnel', classe: 'fr-badge', precision: null }

const tagsExclus = async (
  exclus: readonly string[],
): Promise<readonly TagDuCra[]> =>
  exclus.map((id) => ({ id, nom: 'Exclu', description: null, badge }))

describe('données de la page de saisie d’une coordination', () => {
  it('reprend les valeurs de départ', async () => {
    expect(
      (
        await donneesDeLaPage(
          COORDINATEUR,
          { date: '2026-06-01', duree: { duree: '30' }, tags: [{ id: TAG }] },
          tagsExclus,
        )
      ).defaultValues,
    ).toEqual({
      date: '2026-06-01',
      coordinateurId: COORDINATEUR,
      duree: { duree: '30' },
      tags: [{ id: TAG }],
    })
  })

  it('complète des valeurs de départ vides', async () => {
    expect(
      (await donneesDeLaPage(COORDINATEUR, {}, tagsExclus)).defaultValues,
    ).toEqual({
      date: new Date().toISOString().slice(0, 10),
      coordinateurId: COORDINATEUR,
      duree: {},
      tags: [],
    })
  })

  it('cherche les tags initiaux en écartant ceux déjà choisis', async () => {
    expect(
      (
        await donneesDeLaPage(
          COORDINATEUR,
          { tags: [{ id: TAG }, {}] },
          tagsExclus,
        )
      ).initialTagsOptions,
    ).toEqual([{ id: TAG, nom: 'Exclu', badge }])
  })
})
