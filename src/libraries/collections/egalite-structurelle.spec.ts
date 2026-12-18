import { describe, expect, it } from 'vitest'
import { egaliteStructurelle } from './egalite-structurelle'

describe('égalité structurelle', () => {
  it('tient deux textes identiques pour égaux', () => {
    expect(egaliteStructurelle('Reims', 'Reims')).toBe(true)
  })

  it('distingue deux textes différents', () => {
    expect(egaliteStructurelle('Reims', 'Épernay')).toBe(false)
  })

  it('distingue un nombre du même nombre écrit en texte', () => {
    expect(egaliteStructurelle(51, '51')).toBe(false)
  })

  it('distingue l’absence de valeur d’un objet vide', () => {
    expect(egaliteStructurelle(null, {})).toBe(false)
  })

  it('distingue un objet vide de l’absence de valeur', () => {
    expect(egaliteStructurelle({}, null)).toBe(false)
  })

  it('tient deux objets aux mêmes champs pour égaux, quel que soit leur ordre', () => {
    expect(
      egaliteStructurelle(
        { voie: '12 rue de la Paix', commune: 'Reims' },
        { commune: 'Reims', voie: '12 rue de la Paix' },
      ),
    ).toBe(true)
  })

  it('distingue deux objets dont un champ diffère', () => {
    expect(
      egaliteStructurelle({ commune: 'Reims' }, { commune: 'Épernay' }),
    ).toBe(false)
  })

  it('distingue un objet d’un objet qui a un champ de plus', () => {
    expect(
      egaliteStructurelle({ commune: 'Reims' }, { commune: 'Reims', voie: '' }),
    ).toBe(false)
  })

  it('distingue un objet d’un objet qui a un champ de moins', () => {
    expect(
      egaliteStructurelle({ commune: 'Reims', voie: '' }, { commune: 'Reims' }),
    ).toBe(false)
  })

  it('tient un champ non défini pour absent', () => {
    expect(
      egaliteStructurelle(
        { commune: 'Reims', voie: undefined },
        { commune: 'Reims' },
      ),
    ).toBe(true)
  })

  it('tient un champ absent pour non défini', () => {
    expect(
      egaliteStructurelle(
        { commune: 'Reims' },
        { commune: 'Reims', voie: undefined },
      ),
    ).toBe(true)
  })

  it('tient deux listes aux mêmes éléments pour égales, quel que soit leur ordre', () => {
    expect(
      egaliteStructurelle(['Wifi', 'Imprimante'], ['Imprimante', 'Wifi']),
    ).toBe(true)
  })

  it('distingue deux listes dont un élément diffère', () => {
    expect(
      egaliteStructurelle(['Wifi', 'Imprimante'], ['Wifi', 'Scanner']),
    ).toBe(false)
  })

  it('distingue deux listes qui ne répètent pas autant les mêmes éléments', () => {
    expect(
      egaliteStructurelle(
        ['Wifi', 'Wifi', 'Imprimante'],
        ['Wifi', 'Imprimante', 'Imprimante'],
      ),
    ).toBe(false)
  })

  it('distingue une liste d’une liste plus longue', () => {
    expect(egaliteStructurelle(['Wifi'], ['Wifi', 'Wifi'])).toBe(false)
  })

  it('tient des listes d’objets égaux pour égales, quel que soit l’ordre des listes et des champs', () => {
    expect(
      egaliteStructurelle(
        [
          { jour: 'Mo', heures: '09:00' },
          { jour: 'Tu', heures: '14:00' },
        ],
        [
          { heures: '14:00', jour: 'Tu' },
          { heures: '09:00', jour: 'Mo' },
        ],
      ),
    ).toBe(true)
  })

  it('distingue une liste vide d’un objet vide', () => {
    expect(egaliteStructurelle([], {})).toBe(false)
  })

  it('distingue une liste d’un texte de même longueur', () => {
    expect(egaliteStructurelle(['Wifi'], 'W')).toBe(false)
  })

  it('distingue un objet vide d’une liste vide', () => {
    expect(egaliteStructurelle({}, [])).toBe(false)
  })
})
