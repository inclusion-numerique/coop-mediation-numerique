import { describe, expect, it } from 'vitest'
import { Commune } from '../../domain'
import { facultative, lue } from './lue.transfer'

const toujoursLue = { safe: () => 'valeur par défaut' }

const toujoursConstruite = () => 'valeur par défaut'

describe('lecture d’une valeur facultative de la base', () => {
  it('lit une valeur valide', () => {
    expect(lue(Commune, 'Lyon')).toBe('Lyon')
  })

  it('tient pour absente une valeur invalide', () => {
    expect(lue(Commune, ' ')).toBeNull()
  })

  it('tient pour absente une valeur nulle sans la confier au modèle', () => {
    expect(lue(toujoursLue, null)).toBeNull()
  })

  it('construit une valeur présente', () => {
    expect(facultative(Commune, 'Lyon')).toBe('Lyon')
  })

  it('ne construit rien d’une valeur nulle', () => {
    expect(facultative(toujoursConstruite, null)).toBeNull()
  })
})
