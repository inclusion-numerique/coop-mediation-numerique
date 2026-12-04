import { describe, expect, it } from 'vitest'
import { success } from '@/libraries/result'
import {
  ActiviteId,
  Commune,
  DateDActivite,
  EmployeuseId,
  UtilisateurId,
} from '../../../domain'
import type { RecalerLaSituationDesActivitesPorts } from './ports'
import type {
  ActiviteARecaler,
  ActiviteRecalee,
  ContratDuJour,
} from './recalage'
import {
  type PointDeDepart,
  type RecalageEffectue,
  recalerLaSituationDesActivites,
} from './recaler-la-situation-des-activites'

const mediateur = UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b')
const autre = UtilisateurId('1927f824-b84d-4840-ae2e-e4a96a7a519b')
const id = ActiviteId('a0000000-0000-4000-8000-000000000001')
const date = DateDActivite('2026-11-05')
const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })
const ancienne = EmployeuseId(1)
const nouvelle = EmployeuseId(2)

const sansContrat: ContratDuJour = { _tag: 'SansContrat' }
const chezLaNouvelle: ContratDuJour = {
  _tag: 'SousContrat',
  employeuse: { id: nouvelle, commune: lyon },
}
const chezLAncienne: ContratDuJour = {
  _tag: 'SousContrat',
  employeuse: { id: ancienne, commune: lyon },
}

const premierPassage: PointDeDepart = { _tag: 'PremierPassage' }
const depuisHier: PointDeDepart = {
  _tag: 'Depuis',
  instant: new Date('2026-12-01T04:00:00Z'),
}

const saisieDistanteHorsDispositif: ActiviteARecaler = {
  _tag: 'Saisie',
  id,
  date,
  aDistance: true,
  situation: { employeuse: ancienne, conseillerNumerique: false },
}
const saisieDistanteConum: ActiviteARecaler = {
  _tag: 'Saisie',
  id,
  date,
  aDistance: true,
  situation: { employeuse: ancienne, conseillerNumerique: true },
}
const saisieSurPlaceConum: ActiviteARecaler = {
  _tag: 'Saisie',
  id,
  date,
  aDistance: false,
  situation: { employeuse: ancienne, conseillerNumerique: true },
}
const v1HorsDispositif: ActiviteARecaler = {
  _tag: 'ImportV1',
  id,
  situation: { employeuse: ancienne, conseillerNumerique: false },
}
const v1Conum: ActiviteARecaler = {
  _tag: 'ImportV1',
  id,
  situation: { employeuse: ancienne, conseillerNumerique: true },
}

const rattacheeALaNouvelle: ActiviteRecalee = {
  _tag: 'Saisie',
  id,
  date,
  avant: { employeuse: ancienne, conseillerNumerique: false },
  apres: { employeuse: nouvelle, conseillerNumerique: true },
  communeADistance: { _tag: 'Rattachee', commune: lyon },
}

const portsPour = (
  activite: ActiviteARecaler,
  contrat: ContratDuJour,
): RecalerLaSituationDesActivitesPorts => ({
  mediateursAyantDesActivites: async () => [mediateur],
  emploisModifiesDepuis: async () => [mediateur, autre],
  activitesARecaler: async () => [activite],
  calendrierDuMediateur: async () => () => contrat,
  recalerLesActivites: async () => undefined,
})

describe('recaler la situation des activités', () => {
  it.each<{
    cas: string
    activite: ActiviteARecaler
    contrat: ContratDuJour
    recalees: readonly ActiviteRecalee[]
  }>([
    {
      cas: 'compte un CRA v1 pour le dispositif et garde son employeuse',
      activite: v1HorsDispositif,
      contrat: sansContrat,
      recalees: [
        {
          _tag: 'ImportV1',
          id,
          avant: { employeuse: ancienne, conseillerNumerique: false },
          apres: { employeuse: ancienne, conseillerNumerique: true },
        },
      ],
    },
    {
      cas: 'ne réécrit pas un CRA v1 déjà compté pour le dispositif',
      activite: v1Conum,
      contrat: chezLaNouvelle,
      recalees: [],
    },
    {
      cas: 'retire le statut hors contrat, sans effacer l’employeuse',
      activite: saisieDistanteConum,
      contrat: sansContrat,
      recalees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: ancienne, conseillerNumerique: true },
          apres: { employeuse: ancienne, conseillerNumerique: false },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    },
    {
      cas: 'ne réécrit pas une activité déjà hors du dispositif',
      activite: saisieDistanteHorsDispositif,
      contrat: sansContrat,
      recalees: [],
    },
    {
      cas: 'donne le statut sous contrat chez la même employeuse, sans toucher la commune',
      activite: saisieDistanteHorsDispositif,
      contrat: chezLAncienne,
      recalees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: ancienne, conseillerNumerique: false },
          apres: { employeuse: ancienne, conseillerNumerique: true },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    },
    {
      cas: 'rattache une activité à distance à l’employeuse du contrat et à sa commune',
      activite: saisieDistanteHorsDispositif,
      contrat: chezLaNouvelle,
      recalees: [rattacheeALaNouvelle],
    },
    {
      cas: 'rattache une activité sur place à l’employeuse du contrat sans toucher son lieu',
      activite: saisieSurPlaceConum,
      contrat: chezLaNouvelle,
      recalees: [
        {
          _tag: 'Saisie',
          id,
          date,
          avant: { employeuse: ancienne, conseillerNumerique: true },
          apres: { employeuse: nouvelle, conseillerNumerique: true },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    },
  ])('$cas', async ({ activite, contrat, recalees }) => {
    expect(
      await recalerLaSituationDesActivites(portsPour(activite, contrat))({
        pointDeDepart: premierPassage,
      }),
    ).toEqual(
      success({
        pointDeDepart: premierPassage,
        mediateursExamines: 1,
        recalees,
      }),
    )
  })

  it('ne recale ensuite que les médiateurs dont l’emploi a changé', async () => {
    const attendu: RecalageEffectue = {
      pointDeDepart: depuisHier,
      mediateursExamines: 2,
      recalees: [rattacheeALaNouvelle, rattacheeALaNouvelle],
    }
    expect(
      await recalerLaSituationDesActivites(
        portsPour(saisieDistanteHorsDispositif, chezLaNouvelle),
      )({ pointDeDepart: depuisHier }),
    ).toEqual(success(attendu))
  })
})
