import { describe, expect, it } from 'vitest'
import { derniereModificationExterne } from './modification-du-registre.transfer'

const modificationCoop = new Date('2026-09-01T10:00:00Z')
const apres = new Date('2026-09-02T10:00:00Z')
const avant = new Date('2026-08-30T10:00:00Z')

const inscription = (
  surcharge: Partial<{
    source: string | null
    updatedAtCarto: Date | null
    updatedAtMin: Date | null
  }> = {},
) => ({
  source: 'dora',
  updatedAtCarto: apres,
  updatedAtMin: null,
  ...surcharge,
})

describe('la dernière main sur la fiche, quand elle n’est pas la nôtre', () => {
  it('nomme la source tierce qui a écrit après nous', () => {
    expect(
      derniereModificationExterne(inscription(), modificationCoop),
    ).toEqual({ _tag: 'ParSource', date: apres, source: 'dora' })
  })

  it('ne dit rien d’une source tierce qui a écrit au même instant que nous', () => {
    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: modificationCoop }),
        modificationCoop,
      ),
    ).toBeNull()
  })

  it('nomme la carto quand MIN a écrit au même instant qu’elle', () => {
    expect(
      derniereModificationExterne(
        inscription({ updatedAtMin: apres }),
        modificationCoop,
      ),
    ).toEqual({ _tag: 'ParSource', date: apres, source: 'dora' })
  })

  it('ne dit rien d’une source tierce qui a écrit avant nous', () => {
    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: avant }),
        modificationCoop,
      ),
    ).toBeNull()
  })

  it('ne dit rien quand la source est la coop, même horodatée après nous', () => {
    expect(
      derniereModificationExterne(
        inscription({ source: 'Coop numérique' }),
        modificationCoop,
      ),
    ).toBeNull()
  })

  it('ne dit rien quand le registre ne nomme aucune source', () => {
    expect(
      derniereModificationExterne(
        inscription({ source: null }),
        modificationCoop,
      ),
    ).toBeNull()
    expect(
      derniereModificationExterne(
        inscription({ source: '' }),
        modificationCoop,
      ),
    ).toBeNull()
  })

  it('ne dit rien quand aucune écriture tierce n’est horodatée', () => {
    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: null, updatedAtMin: null }),
        modificationCoop,
      ),
    ).toBeNull()
  })

  it('nomme MIN quand MIN a écrit après la carto', () => {
    const plusRecente = new Date('2026-09-03T10:00:00Z')

    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: apres, updatedAtMin: plusRecente }),
        modificationCoop,
      ),
    ).toEqual({
      _tag: 'ParSource',
      date: plusRecente,
      source: 'Mon Inclusion Numérique',
    })
  })

  it('nomme la carto quand elle a écrit après MIN', () => {
    const plusRecente = new Date('2026-09-03T10:00:00Z')

    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: plusRecente, updatedAtMin: apres }),
        modificationCoop,
      ),
    ).toEqual({ _tag: 'ParSource', date: plusRecente, source: 'dora' })
  })

  it('nomme MIN quand la carto n’a rien horodaté', () => {
    expect(
      derniereModificationExterne(
        inscription({ updatedAtCarto: null, updatedAtMin: apres }),
        modificationCoop,
      ),
    ).toEqual({
      _tag: 'ParSource',
      date: apres,
      source: 'Mon Inclusion Numérique',
    })
  })

  it('nomme MIN sur une inscription de la coop, que MIN écrit sans changer la source', () => {
    expect(
      derniereModificationExterne(
        inscription({
          source: 'Coop numérique',
          updatedAtCarto: null,
          updatedAtMin: apres,
        }),
        modificationCoop,
      ),
    ).toEqual({
      _tag: 'ParSource',
      date: apres,
      source: 'Mon Inclusion Numérique',
    })
  })

  it('nomme MIN sur une inscription qui ne nomme aucune source', () => {
    expect(
      derniereModificationExterne(
        inscription({
          source: null,
          updatedAtCarto: null,
          updatedAtMin: apres,
        }),
        modificationCoop,
      ),
    ).toEqual({
      _tag: 'ParSource',
      date: apres,
      source: 'Mon Inclusion Numérique',
    })
  })

  it('nomme MIN même quand la coop a été moissonnée par la carto après lui', () => {
    expect(
      derniereModificationExterne(
        inscription({
          source: 'Coop numérique',
          updatedAtCarto: new Date('2026-09-03T10:00:00Z'),
          updatedAtMin: apres,
        }),
        modificationCoop,
      ),
    ).toEqual({
      _tag: 'ParSource',
      date: apres,
      source: 'Mon Inclusion Numérique',
    })
  })

  it('ne dit rien de MIN quand il a écrit avant nous', () => {
    expect(
      derniereModificationExterne(
        inscription({
          source: null,
          updatedAtCarto: null,
          updatedAtMin: avant,
        }),
        modificationCoop,
      ),
    ).toBeNull()
  })
})
