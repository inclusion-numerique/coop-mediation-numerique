import { describe, expect, it } from 'vitest'
import {
  type ClientApi,
  ClientApiId,
  NomDuClientApi,
  PorteeApi,
} from '@/features/clients-api/domain'
import { valeursDuClientApi } from './valeurs-du-client-api.presenter'

const client: ClientApi = {
  id: ClientApiId('a1b2c3d4-0000-4000-8000-000000000001'),
  nom: NomDuClientApi('Tableau de bord ANCT'),
  portees: [PorteeApi('Activites'), PorteeApi('Structures')],
  validite: { debut: new Date(2026, 0, 1, 10, 0), fin: null },
  creeLe: new Date('2026-01-01T00:00:00Z'),
  modifieLe: new Date('2026-01-01T00:00:00Z'),
}

describe('valeurs du formulaire de modification d’un client API', () => {
  it('reprend le nom, les jours de validité et les permissions du client', () => {
    expect(
      valeursDuClientApi({
        ...client,
        validite: { ...client.validite, fin: new Date(2026, 11, 31, 10, 0) },
      }),
    ).toEqual({
      nom: 'Tableau de bord ANCT',
      debut: '2026-01-01',
      fin: '2026-12-31',
      portees: ['Activites', 'Structures'],
    })
  })

  it('laisse la fin vide pour un client sans fin de validité', () => {
    expect(valeursDuClientApi(client).fin).toBe('')
  })
})
