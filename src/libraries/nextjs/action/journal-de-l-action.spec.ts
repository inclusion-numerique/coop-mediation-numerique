import { describe, expect, it } from 'vitest'
import { journalDeLAction } from './journal-de-l-action'
import { ServerActionError, ServerActionSuccess } from './result'

describe('journalDeLAction', () => {
  it('nomme le succès d’une action par sa feature et son ability', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionSuccess({ id: 'a1' }),
      ).event,
    ).toBe('action:activites:creer-une-activite:success')
  })

  it('journalise un succès au niveau info', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionSuccess(undefined),
      ).level,
    ).toBe('info')
  })

  it('ne journalise aucun attribut d’un succès, pas même sa donnée', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionSuccess({ email: 'jean.dupont@example.com' }),
      ).attributes,
    ).toEqual({})
  })

  it('nomme l’échec d’une action par sa feature et son ability', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionError('NonConnecte'),
      ).event,
    ).toBe('action:activites:creer-une-activite:failure')
  })

  it('journalise le code fermé d’un échec', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionError<'BeneficiaireIntrouvable'>('BeneficiaireIntrouvable'),
      ).attributes,
    ).toEqual({ 'error.type': 'BeneficiaireIntrouvable' })
  })

  it('journalise un échec métier au niveau warn', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionError('SaisieInvalide'),
      ).level,
    ).toBe('warn')
  })

  it('journalise une erreur technique au niveau error', () => {
    expect(
      journalDeLAction('activites:creer-une-activite')(
        ServerActionError('ErreurTechnique'),
      ).level,
    ).toBe('error')
  })
})
