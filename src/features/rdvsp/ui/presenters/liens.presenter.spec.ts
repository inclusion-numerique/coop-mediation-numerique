import { describe, expect, it } from 'vitest'
import {
  hrefDuCompteRdvEnAdministration,
  lienDeMonAgendaRdv,
  lienDuSiteRdv,
} from './liens.presenter'

describe('liens', () => {
  it('mène au site de production de RDV Service Public', () => {
    expect(lienDuSiteRdv(true)).toBe('https://rdv.anct.gouv.fr')
  })

  it('mène au site de démonstration de RDV Service Public', () => {
    expect(lienDuSiteRdv(false)).toBe('https://demo.rdv.anct.gouv.fr')
  })

  it('mène à l’agenda de l’agent', () => {
    expect(lienDeMonAgendaRdv('https://rdv.anct.gouv.fr')).toBe(
      'https://rdv.anct.gouv.fr/agents/agenda',
    )
  })

  it('mène au compte RDV Service Public en administration', () => {
    expect(hrefDuCompteRdvEnAdministration(42)).toBe(
      '/administration/fonctionnalites/rdvsp/42',
    )
  })
})
