import { describe, expect, it } from 'vitest'
import type { TagDuCra } from '../../../action/rechercher-des-tags.key'
import { donneesDeLaSaisieDeMediation } from './donnees-de-la-saisie-de-mediation.presenter'
import { optionsDeDuree } from './options-de-duree.presenter'

const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

const badge = { libelle: 'Personnel', classe: 'fr-badge', precision: null }

const tagsExclus = async (
  exclus: readonly string[],
): Promise<readonly TagDuCra[]> =>
  exclus.map((id) => ({ id, nom: 'Exclu', description: null, badge }))

const mediatheque = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque',
  adresse: '',
  lePlusUtilise: true,
}

const donnees = donneesDeLaSaisieDeMediation()({
  mediateurId: MEDIATEUR,
  stateFromUrl: {
    date: '2026-06-01',
    duree: { duree: '25' },
    tags: [{ id: TAG }, {}],
  },
  lieuxProposes: [mediatheque],
  dureesFrequentes: [17],
  tagsInitiaux: tagsExclus,
})

describe('données de la saisie d’une médiation', () => {
  it('part des valeurs de l’adresse de la page', async () => {
    expect((await donnees).defaultValues).toEqual({
      date: '2026-06-01',
      duree: { duree: '25' },
      tags: [{ id: TAG }, {}],
      structure: { id: mediatheque.id, nom: mediatheque.nom, adresse: '' },
      mediateurId: MEDIATEUR,
    })
  })

  it('cherche les tags initiaux en écartant ceux déjà choisis', async () => {
    expect((await donnees).initialTagsOptions).toEqual([
      { id: TAG, nom: 'Exclu', badge },
    ])
  })

  it('propose les durées fréquentes et la durée choisie', async () => {
    expect((await donnees).dureeOptions).toEqual(
      optionsDeDuree({ dureesFrequentes: [17], incluse: '25' }),
    )
  })

  it('garde les lieux proposés', async () => {
    expect((await donnees).lieuxProposes).toEqual([mediatheque])
  })

  it('ajoute les valeurs propres au type de saisie', async () => {
    expect(
      (
        await donneesDeLaSaisieDeMediation(() => ({ notes: 'Propre' }))({
          mediateurId: MEDIATEUR,
          stateFromUrl: { notes: 'De l’adresse' },
          lieuxProposes: [],
          dureesFrequentes: [],
          tagsInitiaux: tagsExclus,
        })
      ).defaultValues.notes,
    ).toBe('Propre')
  })
})
