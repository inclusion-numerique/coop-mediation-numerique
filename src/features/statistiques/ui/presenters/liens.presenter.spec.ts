import { describe, expect, it } from 'vitest'
import {
  hrefDeLExportDesAccompagnements,
  hrefDeLExportDesStatistiques,
} from './liens.presenter'

describe('liens', () => {
  it('mène à l’export des accompagnements', () => {
    expect(hrefDeLExportDesAccompagnements()).toBe('/coop/mes-activites/export')
  })

  it('mène à l’export public des accompagnements', () => {
    expect(hrefDeLExportDesAccompagnements('p1')).toBe(
      '/coop/mes-activites/export/p1',
    )
  })

  it('mène à l’export des statistiques', () => {
    expect(hrefDeLExportDesStatistiques()).toBe('/coop/mes-statistiques/export')
  })

  it('mène à l’export public des statistiques', () => {
    expect(hrefDeLExportDesStatistiques('p1')).toBe(
      '/coop/mes-statistiques/export/p1',
    )
  })
})
