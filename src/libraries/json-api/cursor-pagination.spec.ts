import { describe, expect, it } from 'vitest'
import { encodeSerializableState } from '@/libraries/etat-encode'
import {
  createCompositeCursor,
  cursorListMeta,
  cursorPageHref,
  JsonApiCursorPaginationQueryParamsValidation,
  parseCompositeCursor,
  prismaCursorPagination,
} from '@/libraries/json-api/cursor-pagination'

const CURSEUR = encodeSerializableState('a')

describe('pagination par curseur', () => {
  describe('paramètres de pagination', () => {
    it('donne par défaut la taille de page maximale', () => {
      expect(JsonApiCursorPaginationQueryParamsValidation.parse({})).toEqual({
        page: { size: 500 },
      })
    })

    it('lit une taille de page transmise en texte', () => {
      expect(
        JsonApiCursorPaginationQueryParamsValidation.parse({
          page: { size: '10' },
        }),
      ).toEqual({ page: { size: 10 } })
    })

    it('accepte une page d’un seul élément', () => {
      expect(
        JsonApiCursorPaginationQueryParamsValidation.safeParse({
          page: { size: 1 },
        }).success,
      ).toBe(true)
    })

    it('refuse une page vide', () => {
      expect(
        JsonApiCursorPaginationQueryParamsValidation.safeParse({
          page: { size: 0 },
        }).success,
      ).toBe(false)
    })

    it('refuse une page plus grande que la taille maximale', () => {
      expect(
        JsonApiCursorPaginationQueryParamsValidation.safeParse({
          page: { size: 501 },
        }).success,
      ).toBe(false)
    })
  })

  describe('pagination Prisma', () => {
    it('lit la première page sans curseur', () => {
      expect(prismaCursorPagination({ page: { size: 10 } })).toEqual({
        take: 10,
        skip: undefined,
        cursor: undefined,
      })
    })

    it('lit la page qui suit un curseur', () => {
      expect(
        prismaCursorPagination({ page: { size: 10, after: CURSEUR } }),
      ).toEqual({ isBefore: false, take: 10, skip: 1, cursor: 'a' })
    })

    it('lit à rebours la page qui précède un curseur', () => {
      expect(
        prismaCursorPagination({ page: { size: 10, before: CURSEUR } }),
      ).toEqual({ isBefore: true, take: -10, skip: 1, cursor: 'a' })
    })

    it('refuse un curseur suivant illisible en désignant le paramètre', () => {
      expect(() =>
        prismaCursorPagination(
          JsonApiCursorPaginationQueryParamsValidation.parse({
            page: { size: 10, after: 'illisible' },
          }),
        ),
      ).toThrow(
        expect.objectContaining({
          issues: [
            expect.objectContaining({
              message: 'Invalid cursor',
              path: ['page', 'after'],
              code: 'custom',
            }),
          ],
        }),
      )
    })

    it('refuse un curseur précédent illisible en désignant le paramètre', () => {
      expect(() =>
        prismaCursorPagination(
          JsonApiCursorPaginationQueryParamsValidation.parse({
            page: { size: 10, before: 'illisible' },
          }),
        ),
      ).toThrow(
        expect.objectContaining({
          issues: [expect.objectContaining({ path: ['page', 'before'] })],
        }),
      )
    })
  })

  describe('curseur composite', () => {
    it('assemble les parties d’un curseur', () => {
      expect(createCompositeCursor('a', 'b')).toBe('a###b')
    })

    it('retrouve les parties d’un curseur assemblé', () => {
      expect(parseCompositeCursor(createCompositeCursor('a', 'b'))).toEqual([
        'a',
        'b',
      ])
    })
  })

  describe('lien vers une page', () => {
    it('mène à la première page sans curseur ni requête', () => {
      expect(cursorPageHref('https://exemple.fr', '/ressources')).toBe(
        'https://exemple.fr/api/v1/ressources',
      )
    })

    it('mène à la page qui suit un curseur', () => {
      expect(
        cursorPageHref('https://exemple.fr', '/ressources', {
          cursor: { direction: 'after', value: 'a' },
        }),
      ).toBe(`https://exemple.fr/api/v1/ressources?page[after]=${CURSEUR}`)
    })

    it('garde la requête après le curseur', () => {
      expect(
        cursorPageHref('https://exemple.fr', '/ressources', {
          cursor: { direction: 'before', value: 'a' },
          query: 'filtre=x',
        }),
      ).toBe(
        `https://exemple.fr/api/v1/ressources?page[before]=${CURSEUR}&filtre=x`,
      )
    })

    it('garde la requête sans curseur', () => {
      expect(
        cursorPageHref('https://exemple.fr', '/ressources', {
          query: 'filtre=x',
        }),
      ).toBe('https://exemple.fr/api/v1/ressources?filtre=x')
    })
  })

  describe('métadonnées d’une liste', () => {
    it('compte les pages entamées et l’absence de pages voisines', () => {
      expect(
        cursorListMeta({
          totalCount: 5,
          take: 2,
          nextCursor: undefined,
          previousCursor: undefined,
        }),
      ).toEqual({
        total_count: 5,
        items_per_page: 2,
        total_pages: 3,
        has_next_page: false,
        has_prev_page: false,
      })
    })

    it('signale les pages voisines', () => {
      expect(
        cursorListMeta({
          totalCount: 5,
          take: 2,
          nextCursor: 'b',
          previousCursor: 'a',
        }),
      ).toMatchObject({ has_next_page: true, has_prev_page: true })
    })
  })
})
