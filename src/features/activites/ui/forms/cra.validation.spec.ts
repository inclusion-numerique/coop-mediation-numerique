import { describe, expect, it } from 'vitest'
import { CraValidation } from './cra.validation'

const materiel = CraValidation.shape.materiel

describe('validation du matériel de la saisie', () => {
  it('accepte « Pas de matériel » seul', () => {
    expect(materiel.safeParse(['Aucun']).success).toBe(true)
  })

  it('accepte plusieurs matériels', () => {
    expect(materiel.safeParse(['Ordinateur', 'Telephone']).success).toBe(true)
  })

  it('refuse « Pas de matériel » combiné à un matériel', () => {
    const resultat = materiel.safeParse(['Ordinateur', 'Aucun'])

    expect(resultat.error?.issues[0]?.message).toBe(
      '« Pas de matériel » ne se combine pas avec un matériel',
    )
  })
})

describe('validation de la saisie commune', () => {
  const premierMessage = (
    champ: 'typeLieu' | 'thematiques',
    valeur: unknown,
  ): string | undefined =>
    CraValidation.shape[champ].safeParse(valeur).error?.issues[0]?.message

  it('demande un lieu d’accompagnement', () => {
    expect(premierMessage('typeLieu', undefined)).toBe(
      'Veuillez renseigner un lieu d’accompagnement',
    )
  })

  it('demande des thématiques absentes', () => {
    expect(premierMessage('thematiques', undefined)).toBe(
      'Veuillez renseigner au moins une thématique',
    )
  })

  it('demande au moins une thématique', () => {
    expect(premierMessage('thematiques', [])).toBe(
      'Veuillez renseigner au moins une thématique',
    )
  })

  it('demande une thématique de médiation quand seules des thématiques administratives restent cochées', () => {
    expect(premierMessage('thematiques', ['SocialSante'])).toBe(
      'Veuillez renseigner au moins une thématique',
    )
  })

  it('accepte l’aide aux démarches administratives seule', () => {
    expect(
      CraValidation.shape.thematiques.safeParse([
        'AideAuxDemarchesAdministratives',
      ]).success,
    ).toBe(true)
  })

  it('ne retient aucun tag par défaut', () => {
    expect(CraValidation.shape.tags.parse(undefined)).toEqual([])
  })

  it('ne retient aucun matériel par défaut', () => {
    expect(materiel.parse(undefined)).toEqual([])
  })

  it('refuse un tag sans identifiant valide', () => {
    expect(CraValidation.shape.tags.safeParse([{ id: 'x' }]).success).toBe(
      false,
    )
  })
})
