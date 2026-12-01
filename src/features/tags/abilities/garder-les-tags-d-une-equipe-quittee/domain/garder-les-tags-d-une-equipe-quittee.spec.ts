import { describe, expect, it } from 'vitest'
import {
  CoordinateurId,
  MediateurId,
  NomDuTag,
  type TagDuCoordinateur,
  TagId,
  type TagsDetenus,
} from '../../../domain'
import { garderLesTagsDUneEquipeQuittee } from './garder-les-tags-d-une-equipe-quittee'
import type { EquipeQuittee } from './ports'

const coordinateurId = CoordinateurId('11111111-1111-4111-8111-111111111111')
const mediateurId = MediateurId('22222222-2222-4222-8222-222222222222')

const accesAuxDroits: TagDuCoordinateur = {
  id: TagId('66666666-6666-4666-8666-666666666661'),
  nom: NomDuTag('Accès aux droits'),
  description: null,
  departement: null,
  utilisateurs: [mediateurId],
}

const quittee: EquipeQuittee = {
  resteMembre: false,
  coordonneLEquipe: false,
  tagsEmployes: [],
}

const tagPersonnel = TagId('55555555-5555-4555-8555-555555555551')

const garder = ({
  equipe,
  detenus,
}: {
  readonly equipe: EquipeQuittee
  readonly detenus: readonly TagsDetenus[]
}) =>
  garderLesTagsDUneEquipeQuittee({
    lireLEquipeQuittee: async () => equipe,
    lireLesTagsDetenus: async () => detenus,
    appliquerLEssaimage: async () => undefined,
  })({ mediateurId, coordinateurId })

describe('garder les tags d’une équipe quittée', () => {
  it('copie chez le partant chaque tag de l’équipe qu’il a employé', async () => {
    expect(
      await garder({
        equipe: { ...quittee, tagsEmployes: [accesAuxDroits] },
        detenus: [{ mediateurId, tags: [] }],
      }),
    ).toEqual({
      success: true,
      data: {
        copies: [
          {
            mediateurId,
            nom: 'Accès aux droits',
            description: null,
            departement: null,
            depuis: [accesAuxDroits.id],
          },
        ],
        reprises: [],
      },
    })
  })

  it('reprend le tag personnel de même nom plutôt que de le dupliquer', async () => {
    expect(
      await garder({
        equipe: { ...quittee, tagsEmployes: [accesAuxDroits] },
        detenus: [
          {
            mediateurId,
            tags: [{ id: tagPersonnel, nom: NomDuTag('accès aux droits') }],
          },
        ],
      }),
    ).toEqual({
      success: true,
      data: {
        copies: [],
        reprises: [
          { depuis: accesAuxDroits.id, mediateurId, vers: tagPersonnel },
        ],
      },
    })
  })

  it.each<{ cas: string; equipe: EquipeQuittee }>([
    {
      cas: 'reste membre de l’équipe',
      equipe: { ...quittee, resteMembre: true, tagsEmployes: [accesAuxDroits] },
    },
    {
      cas: 'coordonne lui-même l’équipe',
      equipe: {
        ...quittee,
        coordonneLEquipe: true,
        tagsEmployes: [accesAuxDroits],
      },
    },
  ])('ne copie rien quand le médiateur $cas', async ({ equipe }) => {
    expect(
      await garder({ equipe, detenus: [{ mediateurId, tags: [] }] }),
    ).toEqual({ success: true, data: { copies: [], reprises: [] } })
  })
})
