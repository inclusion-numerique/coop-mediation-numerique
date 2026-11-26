import { describe, expect, it } from 'vitest'
import { compileMjml } from '@/libraries/emails/rendu'
import { departDUnMembre, sujetDuDepart } from './depart-d-un-membre.email'

const depart = {
  mediateur: 'Camille Durand',
  le: new Date('2026-11-26T23:30:00Z'),
}

describe('Gabarit : départ d’un membre de l’équipe', () => {
  it('nomme le partant dans le sujet', () => {
    expect(sujetDuDepart(depart.mediateur)).toBe(
      'Camille Durand a quitté votre équipe',
    )
  })

  it('date le départ au jour de Paris', () => {
    expect(departDUnMembre.text(depart)).toContain(
      'Camille Durand a quitté votre équipe le 27 novembre 2026.',
    )
  })

  it('mène le coordinateur à la page de son équipe', () => {
    expect(departDUnMembre.text(depart)).toContain('/coop/mon-equipe')
  })

  it('porte le lien vers la page de l’équipe dans sa version html', () => {
    expect(departDUnMembre.mjml(depart)).toContain('/coop/mon-equipe')
  })

  it('se compile en html valide', async () => {
    await expect(compileMjml(departDUnMembre.mjml(depart))).resolves.toContain(
      'Camille Durand a quitté votre équipe',
    )
  })
})
