import { describe, expect, it } from 'vitest'
import {
  curseurDUtilisateur,
  UtilisateursQueryParamsValidation,
} from './utilisateurs.params'

const identifiant = '0927f824-b84d-4840-ae2e-e4a96a7a519b'

describe('paramètres de la liste des utilisateurs', () => {
  it('ne filtre rien par défaut', () => {
    expect(UtilisateursQueryParamsValidation.parse({}).filter).toEqual({})
  })

  it('lit un identifiant isolé comme une liste', () => {
    expect(
      UtilisateursQueryParamsValidation.parse({
        filter: { conseiller_numerique_id_pg: '42', dataspace_id: '7' },
      }).filter,
    ).toEqual({ conseiller_numerique_id_pg: ['42'], dataspace_id: ['7'] })
  })

  it('garde une liste d’identifiants telle quelle', () => {
    expect(
      UtilisateursQueryParamsValidation.parse({
        filter: { conseiller_numerique_id_pg: ['42', '43'] },
      }).filter.conseiller_numerique_id_pg,
    ).toEqual(['42', '43'])
  })

  it.each(['0', '1'])(
    'accepte %s pour les filtres de conseiller numérique et de suppression',
    (valeur) => {
      expect(
        UtilisateursQueryParamsValidation.parse({
          filter: { conseiller_numerique: valeur, soft_deleted: valeur },
        }).filter,
      ).toEqual({ conseiller_numerique: valeur, soft_deleted: valeur })
    },
  )

  it('refuse un filtre de suppression autre que 0 ou 1', () => {
    expect(
      UtilisateursQueryParamsValidation.safeParse({
        filter: { soft_deleted: 'oui' },
      }).success,
    ).toBe(false)
  })

  it('refuse un filtre de conseiller numérique autre que 0 ou 1', () => {
    expect(
      UtilisateursQueryParamsValidation.safeParse({
        filter: { conseiller_numerique: 'oui' },
      }).success,
    ).toBe(false)
  })
})

describe('curseur d’un utilisateur', () => {
  it('n’existe pas sans curseur', () => {
    expect(curseurDUtilisateur(undefined)).toBeNull()
  })

  it('lit la date de création et l’identifiant du curseur', () => {
    expect(
      curseurDUtilisateur(['2026-01-01T00:00:00.000Z', identifiant]),
    ).toEqual({ created: '2026-01-01T00:00:00.000Z', id: identifiant })
  })

  it('refuse un curseur sans identifiant valide', () => {
    expect(() =>
      curseurDUtilisateur(['2026-01-01T00:00:00.000Z', 'inconnu']),
    ).toThrow()
  })
})
