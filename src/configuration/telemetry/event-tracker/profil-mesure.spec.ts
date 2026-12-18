import { describe, expect, it } from 'vitest'
import { commandeDuProfil, profilMesure } from './profil-mesure'

const COMPTE = { id: 'compte' }

describe('profil transmis à la mesure d’audience', () => {
  it.each<[string, Parameters<typeof profilMesure>[0], string | null]>([
    [
      'un coordinateur reste coordinateur, même conseiller numérique',
      { coordinateur: COMPTE, mediateur: COMPTE, isConseillerNumerique: true },
      'coordinateur',
    ],
    [
      'un médiateur conseiller numérique est conseiller numérique',
      { coordinateur: null, mediateur: COMPTE, isConseillerNumerique: true },
      'conseiller-numerique',
    ],
    [
      'un médiateur est médiateur',
      { coordinateur: null, mediateur: COMPTE, isConseillerNumerique: false },
      'mediateur',
    ],
    [
      'un compte sans rôle de terrain n’a pas de profil',
      { coordinateur: null, mediateur: null, isConseillerNumerique: false },
      null,
    ],
  ])('%s', (_, compte, attendu) => {
    expect(profilMesure(compte)).toBe(attendu)
  })

  it('range le profil dans la dimension personnalisée du profil', () => {
    expect(commandeDuProfil('mediateur')).toStrictEqual([
      'setCustomDimension',
      1,
      'mediateur',
    ])
  })
})
