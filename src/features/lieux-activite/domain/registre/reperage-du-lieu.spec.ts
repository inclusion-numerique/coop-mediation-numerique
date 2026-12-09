import {
  Adresse,
  Localisation,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { BanId } from '../identifiants/ban-id'
import { type Reperage, reperageDuLieu } from './reperage-du-lieu'

const reperageCoop: Reperage = {
  adresse: Adresse({
    voie: "14 Rue de l'Est",
    commune: 'Boulogne-Billancourt',
    code_postal: '92100',
    code_insee: '92012',
  }),
  localisation: Localisation({ latitude: 48.83, longitude: 2.24 }),
  banId: BanId('92012_3185_00014'),
}

const memeAdresseAuRegistre: Reperage = {
  adresse: Adresse({
    voie: "14  Rue De L'Est",
    commune: 'Boulogne-Billancourt',
    code_postal: '92100',
    code_insee: '92012',
  }),
  localisation: Localisation({ latitude: 48.831, longitude: 2.241 }),
  banId: null,
}

const autreAdresseAuRegistre: Reperage = {
  adresse: Adresse({
    voie: '8 Boulevard Jean Jaurès',
    commune: 'Boulogne-Billancourt',
    code_postal: '92100',
    code_insee: '92012',
  }),
  localisation: null,
  banId: null,
}

describe('le repérage d’un lieu', () => {
  it('est celui de la coop quand le lieu n’est pas inscrit au registre', () => {
    expect(reperageDuLieu({ coop: reperageCoop, registre: null })).toBe(
      reperageCoop,
    )
  })

  it('est celui de la coop quand le registre ne porte aucune adresse', () => {
    expect(
      reperageDuLieu({
        coop: reperageCoop,
        registre: { adresse: null, localisation: null, banId: null },
      }),
    ).toBe(reperageCoop)
  })

  it('prend l’adresse et la position du registre', () => {
    expect(
      reperageDuLieu({ coop: reperageCoop, registre: memeAdresseAuRegistre }),
    ).toEqual({ ...memeAdresseAuRegistre, banId: reperageCoop.banId })
  })

  it('prend la clef BAN du registre quand il en porte une', () => {
    expect(
      reperageDuLieu({
        coop: reperageCoop,
        registre: {
          ...autreAdresseAuRegistre,
          banId: BanId('92012_0410_00008'),
        },
      }).banId,
    ).toBe(BanId('92012_0410_00008'))
  })

  it('reprend la position de la coop pour la même adresse sans position au registre', () => {
    expect(
      reperageDuLieu({
        coop: reperageCoop,
        registre: { ...memeAdresseAuRegistre, localisation: null },
      }).localisation,
    ).toBe(reperageCoop.localisation)
  })

  it('reconnaît la même adresse sans code INSEE à son code postal et sa commune', () => {
    expect(
      reperageDuLieu({
        coop: {
          ...reperageCoop,
          adresse: Adresse({
            voie: "14 Rue de l'Est",
            commune: 'Boulogne-Billancourt',
            code_postal: '92100',
          }),
        },
        registre: memeAdresseAuRegistre,
      }).banId,
    ).toBe(reperageCoop.banId)
  })

  it('ne prête pas à une autre adresse la clef BAN de la coop', () => {
    expect(
      reperageDuLieu({ coop: reperageCoop, registre: autreAdresseAuRegistre })
        .banId,
    ).toBeNull()
  })

  it('ne prête pas à une autre adresse la position de la coop', () => {
    expect(
      reperageDuLieu({ coop: reperageCoop, registre: autreAdresseAuRegistre })
        .localisation,
    ).toBeNull()
  })
})
