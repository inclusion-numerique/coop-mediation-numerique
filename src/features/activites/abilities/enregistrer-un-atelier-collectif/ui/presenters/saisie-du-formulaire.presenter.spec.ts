import { describe, expect, it } from 'vitest'
import type { CraCollectifData } from '../forms/cra-collectif.validation'
import { saisieDeLAtelierCollectif } from './saisie-du-formulaire.presenter'

const formulaire: CraCollectifData = {
  id: 'b0000000-0000-4000-8000-000000000001',
  mediateurId: 'c0000000-0000-4000-8000-000000000001',
  rdvServicePublicId: null,
  date: '2026-06-01',
  duree: { duree: '60' },
  typeLieu: 'Autre',
  structure: null,
  lieuCommuneData: {
    id: '69123',
    label: 'Lyon · 69001',
    commune: 'Lyon',
    codePostal: '69001',
    codeInsee: '69123',
  },
  thematiques: ['Email'],
  tags: [],
  precisionsDemarche: 'Ignorée',
  materiel: [],
  notes: null,
  titreAtelier: 'Découvrir sa messagerie',
  niveau: 'Debutant',
  participants: [{ id: 'e0000000-0000-4000-8000-000000000001' }],
  participantsAnonymes: {
    total: 100,
    dejaAccompagne: 1,
    genreMasculin: 2,
    genreFeminin: 3,
    genreNonCommunique: 4,
    trancheAgeMoinsDeDouze: 5,
    trancheAgeDouzeDixHuit: 6,
    trancheAgeDixHuitVingtQuatre: 7,
    trancheAgeVingtCinqTrenteNeuf: 8,
    trancheAgeQuaranteCinquanteNeuf: 9,
    trancheAgeSoixanteSoixanteNeuf: 10,
    trancheAgeSoixanteDixPlus: 11,
    trancheAgeNonCommunique: 12,
    statutSocialScolarise: 13,
    statutSocialSansEmploi: 14,
    statutSocialEnEmploi: 15,
    statutSocialRetraite: 16,
    statutSocialNonCommunique: 17,
  },
}

describe('saisie d’un atelier collectif depuis le formulaire', () => {
  it('traduit un formulaire complet', () => {
    expect(saisieDeLAtelierCollectif(formulaire)).toEqual({
      id: formulaire.id,
      date: '2026-06-01',
      duree: 60,
      typeLieu: 'Autre',
      lieuActiviteId: undefined,
      lieuCommune: { nom: 'Lyon', codePostal: '69001', codeInsee: '69123' },
      thematiques: ['Email'],
      precisionsDemarche: null,
      materiel: [],
      tags: [],
      notes: null,
      rdvId: null,
      titreAtelier: 'Découvrir sa messagerie',
      niveau: 'Debutant',
      participants: ['e0000000-0000-4000-8000-000000000001'],
      participantsAnonymes: {
        total: 100,
        dejaAccompagnes: 1,
        genres: { masculin: 2, feminin: 3 },
        tranchesDAge: {
          moinsDeDouze: 5,
          douzeDixHuit: 6,
          dixHuitVingtQuatre: 7,
          vingtCinqTrenteNeuf: 8,
          quaranteCinquanteNeuf: 9,
          soixanteSoixanteNeuf: 10,
          soixanteDixPlus: 11,
        },
        statutsSociaux: {
          scolarise: 13,
          sansEmploi: 14,
          enEmploi: 15,
          retraite: 16,
        },
      },
    })
  })

  it('laisse la commune non renseignée', () => {
    expect(
      saisieDeLAtelierCollectif({ ...formulaire, lieuCommuneData: null })
        .lieuCommune,
    ).toBeNull()
  })

  it('ne garde que l’identifiant des tags', () => {
    expect(
      saisieDeLAtelierCollectif({
        ...formulaire,
        tags: [{ id: 'f0000000-0000-4000-8000-000000000001' }],
      }).tags,
    ).toEqual(['f0000000-0000-4000-8000-000000000001'])
  })
})
