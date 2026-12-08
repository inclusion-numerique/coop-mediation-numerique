import { describe, expect, it } from 'vitest'
import { participantsAnonymesDefault } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  craCollectif,
  craDeDemarcheAdministrative,
  craIndividuel,
} from '@/features/activites/fixtures/cra'

const mediateurId = 'c513c349-46dc-461a-a3dc-a81d53c459b6'
const beneficiaireId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'
const lieuId = '36929ed7-3b6f-4ed3-9924-b5e1a6c27096'

const lieuVide = {
  structureId: null,
  lieuCommune: null,
  lieuCodePostal: null,
  lieuCodeInsee: null,
}

const colonnesDeLieu = ({
  structureId,
  lieuCommune,
  lieuCodePostal,
  lieuCodeInsee,
}: {
  structureId?: string | null
  lieuCommune?: string | null
  lieuCodePostal?: string | null
  lieuCodeInsee?: string | null
}) => ({ structureId, lieuCommune, lieuCodePostal, lieuCodeInsee })

describe('constructeurs des CRA de démonstration', () => {
  it('vident les colonnes de lieu d’un CRA individuel qui ne les renseigne pas', () => {
    expect(
      colonnesDeLieu(
        craIndividuel({
          mediateurId,
          beneficiaireId,
          structureEmployeuseId: lieuId,
        }).activite,
      ),
    ).toEqual(lieuVide)
  })

  it('vident la commune d’un CRA de démarche administrative dans un lieu d’activité', () => {
    expect(
      colonnesDeLieu(
        craDeDemarcheAdministrative({
          mediateurId,
          beneficiaireId,
          structureEmployeuseId: lieuId,
          typeLieu: 'LieuActivite',
          structureId: lieuId,
        }).activite,
      ),
    ).toEqual({ ...lieuVide, structureId: lieuId })
  })

  it('vident les colonnes de lieu d’un CRA collectif qui ne les renseigne pas', () => {
    expect(
      colonnesDeLieu(
        craCollectif({
          mediateurId,
          beneficiaireIds: [beneficiaireId],
          participantsAnonymes: participantsAnonymesDefault,
          structureEmployeuseId: lieuId,
        }).activite,
      ),
    ).toEqual(lieuVide)
  })

  it('gardent la commune renseignée', () => {
    expect(
      colonnesDeLieu(
        craIndividuel({
          mediateurId,
          beneficiaireId,
          structureEmployeuseId: lieuId,
          typeLieu: 'Domicile',
          lieuCommune: 'Lyon 2eme',
          lieuCodePostal: '69002',
          lieuCodeInsee: '69382',
        }).activite,
      ),
    ).toEqual({
      structureId: null,
      lieuCommune: 'Lyon 2eme',
      lieuCodePostal: '69002',
      lieuCodeInsee: '69382',
    })
  })
})
