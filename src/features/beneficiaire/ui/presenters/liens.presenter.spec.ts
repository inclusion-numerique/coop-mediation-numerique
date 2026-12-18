import { describe, expect, it } from 'vitest'
import {
  hrefDeLAnalyseDeLImport,
  hrefDeLErreurDeLImport,
  hrefDeLExportDesBeneficiaires,
  hrefDeModificationDuBeneficiaire,
  hrefDesAccompagnements,
  hrefDuBeneficiaire,
} from './liens.presenter'

describe('liens', () => {
  it('mène à la fiche du bénéficiaire', () => {
    expect(hrefDuBeneficiaire('b1')).toBe('/coop/mes-beneficiaires/b1')
  })

  it('mène à la modification du bénéficiaire', () => {
    expect(hrefDeModificationDuBeneficiaire('b1')).toBe(
      '/coop/mes-beneficiaires/b1/modifier',
    )
  })

  it('mène aux accompagnements du bénéficiaire', () => {
    expect(hrefDesAccompagnements('b1')).toBe(
      '/coop/mes-beneficiaires/b1/accompagnements',
    )
  })

  it('mène à l’export avec sa requête', () => {
    expect(hrefDeLExportDesBeneficiaires('tri=nom')).toBe(
      '/coop/mes-beneficiaires/export?tri=nom',
    )
  })

  it('mène à l’analyse de l’import', () => {
    expect(hrefDeLAnalyseDeLImport('i1')).toBe(
      '/coop/mes-beneficiaires/importer/analyse/i1',
    )
  })

  it('encode le message de l’erreur d’import', () => {
    expect(hrefDeLErreurDeLImport('Fichier vide & illisible')).toBe(
      '/coop/mes-beneficiaires/importer/erreur?message=Fichier%20vide%20%26%20illisible',
    )
  })
})
