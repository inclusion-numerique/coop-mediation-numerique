import { describe, expect, it } from 'vitest'
import type { BeneficiaireTrouveParLeCra } from '../../../action/rechercher-des-beneficiaires.key'
import { pageDeSaisieDeMediation } from './page-de-saisie-de-mediation.presenter'

const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'

const marie: BeneficiaireTrouveParLeCra = {
  id: 'e0000000-0000-4000-8000-000000000001',
  prenom: 'Marie',
  nom: 'Curie',
  communeResidence: null,
}

const mediatheque = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque',
  adresse: '',
  lePlusUtilise: true,
}

const page = pageDeSaisieDeMediation()({
  mediateurId: MEDIATEUR,
  depart: { date: '2026-06-01' },
  fournisseurs: {
    lieuxDuMediateur: async () => [mediatheque],
    beneficiairesLesPlusSuivis: async () => [marie],
    dureesFrequentes: async () => [],
    tagsInitiaux: async () => [],
    visibilitesProposees: [{ _tag: 'Personnel' }, { _tag: 'Departemental' }],
  },
})

describe('page de saisie d’une médiation', () => {
  it('propose les bénéficiaires les plus suivis', async () => {
    expect((await page).beneficiairesProposes).toEqual([marie])
  })

  it('part du lieu du médiateur', async () => {
    expect((await page).defaultValues.structure).toEqual({
      id: mediatheque.id,
      nom: mediatheque.nom,
      adresse: '',
    })
  })

  it('ne propose pas de tag départemental', async () => {
    expect((await page).visibilitesDeTag).toEqual([{ _tag: 'Personnel' }])
  })

  it('garde le médiateur de la saisie', async () => {
    expect((await page).mediateurId).toBe(MEDIATEUR)
  })
})
