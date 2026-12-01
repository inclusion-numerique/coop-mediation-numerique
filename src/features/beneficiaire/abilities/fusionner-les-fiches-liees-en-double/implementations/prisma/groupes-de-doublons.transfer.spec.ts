import { describe, expect, it } from 'vitest'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { groupesDeDoublons } from './groupes-de-doublons.transfer'

const mediateur = 'b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b'
const creation = new Date('2026-01-01T00:00:00.000Z')

describe('groupes de doublons lus en base', () => {
  it('regroupe les fiches par médiateur et usager externe', () => {
    expect(
      groupesDeDoublons([
        {
          mediateur_id: mediateur,
          rdv_user_id: 200,
          id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
          accompagnements_count: 2,
          creation,
        },
        {
          mediateur_id: mediateur,
          rdv_user_id: 200,
          id: '3f2504e0-4f89-41d3-9a0c-0305e82c3302',
          accompagnements_count: 0,
          creation,
        },
        {
          mediateur_id: mediateur,
          rdv_user_id: 300,
          id: '3f2504e0-4f89-41d3-9a0c-0305e82c3303',
          accompagnements_count: 1,
          creation,
        },
      ]),
    ).toEqual([
      {
        mediateurId: MediateurId(mediateur),
        rdvUserId: RdvUserId(200),
        fiches: [
          {
            id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'),
            accompagnements: 2,
            creation,
          },
          {
            id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3302'),
            accompagnements: 0,
            creation,
          },
        ],
      },
      {
        mediateurId: MediateurId(mediateur),
        rdvUserId: RdvUserId(300),
        fiches: [
          {
            id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3303'),
            accompagnements: 1,
            creation,
          },
        ],
      },
    ])
  })
})
