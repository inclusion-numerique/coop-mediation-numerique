import { describe, expect, it } from 'vitest'
import {
  mesureDeLaConsultation,
  mesureDuLienEnSavoirPlus,
} from './mesures-des-outils.presenter'

describe('mesures des outils', () => {
  it('mesure l’outil consulté par son nom au catalogue', () => {
    expect(mesureDeLaConsultation('pix')).toStrictEqual({
      categorie: 'Tools',
      action: 'tool_viewed',
      nom: 'pix',
    })
  })

  it('mesure le lien « En savoir plus » suivi par le nom de l’outil', () => {
    expect(mesureDuLienEnSavoirPlus('abc-diag')).toStrictEqual({
      categorie: 'Tools',
      action: 'learn_more_clicked',
      nom: 'abc-diag',
    })
  })
})
