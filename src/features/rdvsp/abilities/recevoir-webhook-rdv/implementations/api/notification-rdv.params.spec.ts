import { describe, expect, it } from 'vitest'
import { lireNotificationRdv } from './notification-rdv.params'

const rdv = {
  id: 1,
  uuid: '0e1f2a3b-4c5d-6e7f-8a9b-0c1d2e3f4a5b',
  starts_at: '2026-08-18T09:00:00.000Z',
  ends_at: '2026-08-18T10:00:00.000Z',
  duration_in_min: 60,
  status: 'unknown',
  url_for_agents: 'https://rdv.anct.gouv.fr/admin/rdvs/1',
  collectif: false,
  organisation: { id: 7, name: 'Médiathèque' },
  agents: [{ id: 4242 }, { id: 5151 }],
}

const motif = {
  id: 3,
  name: 'Accompagnement',
  organisation_id: 7,
  motif_category: { id: 12, name: 'Catégorie du webhook' },
}

describe('lecture de la notification d’un rendez-vous', () => {
  it('rattache le rendez-vous au premier agent notifié', () => {
    expect(lireNotificationRdv(rdv)).toMatchObject({
      success: true,
      data: { agentId: 4242, rdv: { id: 1, agentId: 4242 } },
    })
  })

  it('ne retient pas la catégorie du motif, que le webhook décrit autrement que l’API', () => {
    expect(lireNotificationRdv({ ...rdv, motif })).toMatchObject({
      data: { rdv: { motif: { id: 3, categorieId: null } } },
    })
  })

  it('refuse une notification sans agent', () => {
    expect(lireNotificationRdv({ ...rdv, agents: [] })).toStrictEqual({
      success: false,
      error: { _tag: 'AucunAgent' },
    })
  })

  it('refuse une notification qui ne nomme aucun agent', () => {
    expect(lireNotificationRdv({ ...rdv, agents: undefined })).toStrictEqual({
      success: false,
      error: { _tag: 'AucunAgent' },
    })
  })

  it('refuse un corps qui n’est pas un rendez-vous', () => {
    expect(lireNotificationRdv({ id: 'un' })).toStrictEqual({
      success: false,
      error: { _tag: 'PayloadInexploitable' },
    })
  })
})
