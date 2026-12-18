import { Adresse, Nom } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { LieuId } from '../../../../domain/identifiants/lieu-id'
import type { LieuAFusionner } from '../../domain'
import { lieuChoisiParDefaut } from './lieu-choisi-par-defaut.presenter'

const LIEU = LieuId('550e8400-e29b-41d4-a716-446655440000')

const lieu = (adresse: Adresse | null): LieuAFusionner => ({
  id: LIEU,
  nom: Nom('MAISON FRANCE SERVICES'),
  adresse,
  siret: null,
  rna: null,
  structureCartographieNationaleId: null,
  employesIds: [],
  mediateursEnActiviteIds: [],
  activitesEmployeurIds: [],
  activitesLieuIds: [],
  typologies: [],
  services: [],
  publicsSpecifiquementAdresses: [],
  priseEnChargeSpecifique: [],
  fraisACharge: [],
  dispositifProgrammesNationaux: [],
  formationsLabels: [],
  autresFormationsLabels: [],
  itinerance: [],
  modalitesAcces: [],
  modalitesAccompagnement: [],
  courriels: [],
})

const apercu = (source: LieuAFusionner) => ({
  mergeSource: source,
  mergeTarget: lieu(null),
  mergeCommon: lieu(null),
})

describe('le lieu proposé par défaut à la fusion', () => {
  it('est la source, nommée et située en casse de titre', () => {
    expect(
      lieuChoisiParDefaut(
        apercu(
          lieu(
            Adresse({
              voie: '12 QUAI DU PORT',
              commune: 'ROCHEFORT',
              code_postal: '17300',
            }),
          ),
        ),
      ),
    ).toEqual({
      id: LIEU,
      nom: 'Maison France Services',
      adresse: '12 Quai du Port',
      commune: 'Rochefort',
      codePostal: '17300',
    })
  })

  it('reste sans adresse quand la source n’en a pas', () => {
    expect(lieuChoisiParDefaut(apercu(lieu(null)))).toMatchObject({
      adresse: '',
      commune: '',
      codePostal: '',
    })
  })

  it('ne met pas de majuscule là où la voie n’en a pas', () => {
    expect(
      lieuChoisiParDefaut(
        apercu(
          lieu(
            Adresse({
              voie: 'quai DU PORT',
              commune: 'ROCHEFORT',
              code_postal: '17300',
            }),
          ),
        ),
      ).adresse,
    ).toBe('quai du Port')
  })
})
