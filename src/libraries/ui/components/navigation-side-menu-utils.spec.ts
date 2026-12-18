import { describe, expect, it } from 'vitest'
import { addActiveStateToItems } from './navigation-side-menu-utils'

const lien = (href: string) => ({ text: href, linkProps: { href } })

const groupe = (texte: string, hrefs: string[]) => ({
  text: texte,
  items: hrefs.map(lien),
})

describe('état actif des entrées du menu latéral', () => {
  it('active l’entrée qui mène à la page courante', () => {
    expect(addActiveStateToItems([lien('/a'), lien('/b')], '/b')).toMatchObject(
      [{ isActive: false }, { isActive: true }],
    )
  })

  it('active la première entrée sans page courante', () => {
    expect(addActiveStateToItems([lien('/a'), lien('/b')])).toMatchObject([
      { isActive: true },
      { isActive: false },
    ])
  })

  it('déplie le groupe qui contient la page courante', () => {
    expect(
      addActiveStateToItems(
        [groupe('Un', ['/a']), groupe('Deux', ['/b', '/c'])],
        '/c',
      ),
    ).toMatchObject([
      { expandedByDefault: false },
      {
        expandedByDefault: true,
        items: [{ isActive: false }, { isActive: true }],
      },
    ])
  })

  it('déplie le premier groupe sans page courante', () => {
    expect(
      addActiveStateToItems([groupe('Un', ['/a']), groupe('Deux', ['/b'])]),
    ).toMatchObject([{ expandedByDefault: true }, { expandedByDefault: false }])
  })

  it('n’active sans page courante que la première entrée du premier groupe', () => {
    expect(
      addActiveStateToItems([
        groupe('Un', ['/a', '/b']),
        groupe('Deux', ['/c']),
      ]),
    ).toMatchObject([
      { items: [{ isActive: true }, { isActive: false }] },
      { items: [{ isActive: false }] },
    ])
  })

  it('garde le dépliage choisi par un groupe', () => {
    expect(
      addActiveStateToItems(
        [{ ...groupe('Un', ['/a']), expandedByDefault: true }],
        '/z',
      ),
    ).toMatchObject([{ expandedByDefault: true }])
  })
})
