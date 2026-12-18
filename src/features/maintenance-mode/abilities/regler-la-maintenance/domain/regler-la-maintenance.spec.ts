import { describe, expect, it } from 'vitest'
import {
  AuteurId,
  MessageDeMaintenance,
} from '@/features/maintenance-mode/domain'
import { reglerLaMaintenance } from './regler-la-maintenance'

const message = MessageDeMaintenance('Bascule de la base')

const maintenant = new Date('2026-11-26T08:00:00.000Z')

const auteurId = AuteurId('a1b2c3d4-0000-4000-8000-000000000001')

const ecritureInattendue = () =>
  Promise.reject(new Error('écriture inattendue'))

const ecritureAttendue = async () => undefined

const aucuneEcriture = {
  ouvrirUnePeriode: ecritureInattendue,
  changerLeMessage: ecritureInattendue,
  cloreLaPeriode: ecritureInattendue,
}

const sansPeriodeEnCours = reglerLaMaintenance({
  lireLaPeriodeEnCours: async () => null,
  ...aucuneEcriture,
  ouvrirUnePeriode: ecritureAttendue,
})

const avecPeriodeEnCoursPourLeMessage = reglerLaMaintenance({
  lireLaPeriodeEnCours: async () => ({ id: 'periode-en-cours' }),
  ...aucuneEcriture,
  changerLeMessage: ecritureAttendue,
})

const avecPeriodeEnCoursPourLaCloture = reglerLaMaintenance({
  lireLaPeriodeEnCours: async () => ({ id: 'periode-en-cours' }),
  ...aucuneEcriture,
  cloreLaPeriode: ecritureAttendue,
})

const sansPeriodeNiEcriture = reglerLaMaintenance({
  lireLaPeriodeEnCours: async () => null,
  ...aucuneEcriture,
})

describe('régler la maintenance', () => {
  it('ouvre une période quand aucune n’est en cours', async () => {
    expect(
      await sansPeriodeEnCours({
        demande: { _tag: 'Activer', message },
        auteurId,
        maintenant,
      }),
    ).toEqual({
      success: true,
      data: { _tag: 'Ouvrir', message, auteurId, debut: maintenant },
    })
  })

  it('change le message de la période en cours', async () => {
    expect(
      await avecPeriodeEnCoursPourLeMessage({
        demande: { _tag: 'Activer', message: null },
        auteurId,
        maintenant,
      }),
    ).toEqual({
      success: true,
      data: {
        _tag: 'ChangerLeMessage',
        periodeId: 'periode-en-cours',
        message: null,
      },
    })
  })

  it('clôt la période en cours', async () => {
    expect(
      await avecPeriodeEnCoursPourLaCloture({
        demande: { _tag: 'Desactiver' },
        auteurId,
        maintenant,
      }),
    ).toEqual({
      success: true,
      data: { _tag: 'Clore', periodeId: 'periode-en-cours', fin: maintenant },
    })
  })

  it('ne fait rien quand on désactive sans période en cours', async () => {
    expect(
      await sansPeriodeNiEcriture({
        demande: { _tag: 'Desactiver' },
        auteurId,
        maintenant,
      }),
    ).toEqual({ success: true, data: { _tag: 'RienAFaire' } })
  })
})
