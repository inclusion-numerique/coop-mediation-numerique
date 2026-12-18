import { describe, expect, it } from 'vitest'
import { success } from '@/libraries/result'
import {
  type ActiviteARecaler,
  ActiviteId,
  type ActiviteRecalee,
  Commune,
  DateDActivite,
  EmployeuseId,
  UtilisateurId,
} from '../../../domain'
import type { ReattribuerLesActivitesALEmployeusePorts } from './ports'
import { reattribuerLesActivitesALEmployeuse } from './reattribuer-les-activites-a-l-employeuse'

const utilisateurId = UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b')
const id = ActiviteId('a0000000-0000-4000-8000-000000000001')
const date = DateDActivite('2026-11-05')
const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })
const ancienne = EmployeuseId(1)
const nouvelle = EmployeuseId(2)

const saisie = (
  aDistance: boolean,
  employeuse: EmployeuseId,
  conseillerNumerique: boolean,
): ActiviteARecaler => ({
  _tag: 'Saisie',
  id,
  date,
  aDistance,
  situation: { employeuse, conseillerNumerique },
})

const ecritureInattendue = new Error('Écriture inattendue')

const periode = {
  utilisateurId,
  employeuseId: nouvelle,
  du: DateDActivite('2026-11-01'),
  au: DateDActivite('2026-12-04'),
}

const portsPour = (
  activite: ActiviteARecaler,
): ReattribuerLesActivitesALEmployeusePorts => ({
  activitesDeLaPeriode: async () => [activite],
  communeDeLEmployeuse: async () => lyon,
  recalerLesActivites: async () => undefined,
})

describe('réattribuer les activités à l’employeuse', () => {
  it.each<{
    cas: string
    activite: ActiviteARecaler
    reattribuees: readonly ActiviteRecalee[]
  }>([
    {
      cas: 'laisse un CRA v1 intact',
      activite: {
        _tag: 'ImportV1',
        id,
        situation: { employeuse: ancienne, conseillerNumerique: false },
      },
      reattribuees: [],
    },
    {
      cas: 'ne réécrit pas une activité déjà chez l’employeuse, hors du dispositif',
      activite: saisie(true, nouvelle, false),
      reattribuees: [],
    },
    {
      cas: 'rattache une activité sur place à l’employeuse sans toucher son lieu',
      activite: saisie(false, ancienne, false),
      reattribuees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: ancienne, conseillerNumerique: false },
          apres: { employeuse: nouvelle, conseillerNumerique: false },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    },
    {
      cas: 'rattache une activité à distance à l’employeuse et à sa commune',
      activite: saisie(true, ancienne, false),
      reattribuees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: ancienne, conseillerNumerique: false },
          apres: { employeuse: nouvelle, conseillerNumerique: false },
          communeADistance: { _tag: 'Rattachee', commune: lyon },
        },
      ],
    },
    {
      cas: 'retire du dispositif une activité déjà chez l’employeuse, sans toucher la commune',
      activite: saisie(true, nouvelle, true),
      reattribuees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: nouvelle, conseillerNumerique: true },
          apres: { employeuse: nouvelle, conseillerNumerique: false },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    },
  ])('$cas', async ({ activite, reattribuees }) => {
    expect(
      await reattribuerLesActivitesALEmployeuse(portsPour(activite))({
        utilisateurId,
        employeuseId: nouvelle,
        du: DateDActivite('2026-11-01'),
        au: DateDActivite('2026-12-04'),
      }),
    ).toEqual(success({ reattribuees }))
  })

  it('n’écrit rien quand aucune activité ne change', async () => {
    expect(
      await reattribuerLesActivitesALEmployeuse({
        ...portsPour(saisie(false, nouvelle, false)),
        recalerLesActivites: () => Promise.reject(ecritureInattendue),
      })(periode),
    ).toEqual(success({ reattribuees: [] }))
  })

  it('laisse remonter l’échec de l’écriture des activités réattribuées', async () => {
    await expect(
      reattribuerLesActivitesALEmployeuse({
        ...portsPour(saisie(false, ancienne, false)),
        recalerLesActivites: () => Promise.reject(ecritureInattendue),
      })(periode),
    ).rejects.toBe(ecritureInattendue)
  })
})
