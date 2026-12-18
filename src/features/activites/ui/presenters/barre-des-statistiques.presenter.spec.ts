import { describe, expect, it } from 'vitest'
import { filtresDesStatistiques } from '../filtres/statistiques.filtre'
import {
  barreDesStatistiquesAvec,
  type LecturesDeLaBarreDesStatistiques,
} from './barre-des-statistiques.presenter'

const LIEU = 'd0000000-0000-4000-8000-000000000001'
const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'
const TAG = 'f0000000-0000-4000-8000-000000000001'

const aucunLieu = { lieux: [], communes: [], departements: [] }

const equipe = Array.from({ length: 16 }, (_, rang) => ({
  value: `mediateur-${rang}`,
  label: `Médiateur ${rang}`,
}))

const employeuses = Array.from({ length: 12 }, (_, rang) => ({
  value: String(rang + 1),
  label: `Employeuse ${rang + 1}`,
}))

const tags = Array.from({ length: 12 }, (_, rang) => ({
  id: `tag-${rang}`,
  nom: `Tag ${rang}`,
}))

const AUCUNE_LECTURE: LecturesDeLaBarreDesStatistiques = {
  lieux: async () => ({ suggestions: aucunLieu, choisies: aucunLieu }),
  tagsSuggeres: async () => [],
  tagsChoisis: async () => [],
  employeuses: async () => [],
  mediateurs: async () => [],
}

const barre = (
  lectures: Partial<LecturesDeLaBarreDesStatistiques>,
  parametres: Record<string, string> = {},
) =>
  barreDesStatistiquesAvec({ ...AUCUNE_LECTURE, ...lectures })(
    { chemin: '/coop/mes-statistiques', parametres },
    filtresDesStatistiques.charger(parametres),
  )

describe('barre des statistiques', () => {
  it('propose dix médiateurs et dit combien l’équipe en compte', async () => {
    expect(
      (await barre({ mediateurs: async () => equipe })).mediateurs,
    ).toEqual({
      suggestions: equipe.slice(0, 10),
      choisies: [],
      total: 16,
    })
  })

  it('propose dix structures employeuses', async () => {
    expect(
      (await barre({ employeuses: async () => employeuses })).employeuses
        .suggestions,
    ).toEqual(employeuses.slice(0, 10))
  })

  it('retrouve la structure employeuse choisie dans l’URL', async () => {
    expect(
      (
        await barre(
          { employeuses: async () => employeuses },
          { structuresEmployeuses: '3' },
        )
      ).employeuses.choisies,
    ).toEqual([{ value: '3', label: 'Employeuse 3' }])
  })

  it('propose dix tags en options', async () => {
    expect(
      (await barre({ tagsSuggeres: async () => tags })).tags.suggestions,
    ).toEqual(
      tags.slice(0, 10).map(({ id, nom }) => ({ value: id, label: nom })),
    )
  })

  it('présente les tags choisis en options', async () => {
    expect(
      (
        await barre(
          { tagsChoisis: async () => [{ id: TAG, nom: 'Rentrée' }] },
          { tags: TAG },
        )
      ).tags.choisies,
    ).toEqual([{ value: TAG, label: 'Rentrée' }])
  })

  it('nomme les filtres appliqués par leurs libellés', async () => {
    expect(
      (
        await barre(
          {
            lieux: async () => ({
              suggestions: aucunLieu,
              choisies: {
                ...aucunLieu,
                lieux: [{ value: LIEU, label: 'Médiathèque' }],
              },
            }),
            mediateurs: async () => [{ value: MEDIATEUR, label: 'Ada' }],
          },
          { lieux: LIEU, mediateurs: MEDIATEUR },
        )
      ).filtres.libelles,
    ).toEqual(['Ada', 'Médiathèque'])
  })
})
