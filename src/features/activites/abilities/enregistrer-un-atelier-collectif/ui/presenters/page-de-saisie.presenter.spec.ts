import { describe, expect, it } from 'vitest'
import {
  type AccompagnementIndividuel,
  type ActiviteConsultee,
  ActiviteId,
  type AtelierCollectif,
  aucuneParticipationAnonyme,
  BeneficiaireId,
  DateDActivite,
  DureeEnMinutes,
  EmployeuseId,
  MediateurId,
  type ParticipantsAnonymes,
  participantsAnonymesDe,
  ThematiqueDeMediation,
} from '../../../../domain'
import type { FournisseursDeLaSaisieDeMediation } from '../../../../ui/presenters/saisie/page-de-saisie-de-mediation.presenter'
import {
  cheminDeDuplicationCollective,
  nouvelleSaisieCollective,
  saisieCollectiveAModifier,
} from './page-de-saisie.presenter'

const MEDIATEUR = 'c0000000-0000-4000-8000-000000000001'
const instant = new Date('2026-11-10T09:00:00.000Z')

const individuel: AccompagnementIndividuel = {
  _tag: 'Individuel',
  id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
  mediateurId: MediateurId(MEDIATEUR),
  date: DateDActivite('2026-11-10'),
  duree: DureeEnMinutes(45),
  lieu: { _tag: 'ADistance', communeDeRattachement: null },
  thematiques: { mediation: [ThematiqueDeMediation('Email')], demarche: null },
  equipement: { _tag: 'NonRenseigne' },
  tags: [],
  notes: null,
  origine: { _tag: 'Saisie' },
  employeuse: EmployeuseId(1),
  conseillerNumerique: false,
  creation: instant,
  modification: instant,
  beneficiaire: {
    _tag: 'Suivi',
    id: BeneficiaireId('e0000000-0000-4000-8000-000000000001'),
  },
  autonomie: null,
  orientation: { _tag: 'NonRenseignee' },
}

const {
  beneficiaire: _beneficiaire,
  autonomie: _autonomie,
  orientation: _orientation,
  ...commun
} = individuel

const aucunAnonyme = (): ParticipantsAnonymes => {
  const resultat = participantsAnonymesDe(aucuneParticipationAnonyme)
  if (!resultat.success) {
    throw new Error(resultat.error._tag)
  }
  return resultat.data
}

const collectif: AtelierCollectif = {
  ...commun,
  _tag: 'Collectif',
  titre: null,
  niveau: null,
  participants: { suivis: [], anonymes: aucunAnonyme() },
}

const affichage = { lieu: null, suivis: [], tags: [], rendezVous: null }

const lue =
  (activite: ActiviteConsultee['activite'] | null) =>
  async (): Promise<ActiviteConsultee | null> =>
    activite === null ? null : { activite, affichage }

const fournisseurs: FournisseursDeLaSaisieDeMediation = {
  lieuxDuMediateur: async () => [],
  beneficiairesLesPlusSuivis: async () => [],
  dureesFrequentes: async () => [],
  tagsInitiaux: async () => [],
  visibilitesProposees: [],
}

const demande = { id: collectif.id, mediateurId: MEDIATEUR }

describe('page de saisie d’un atelier collectif', () => {
  it('part de valeurs propres à l’atelier collectif', async () => {
    expect(
      (
        await nouvelleSaisieCollective({
          mediateurId: MEDIATEUR,
          v: undefined,
          fournisseurs,
        })
      ).defaultValues,
    ).toMatchObject({ participants: [] })
  })

  it('reprend l’atelier à modifier', async () => {
    expect(
      (
        await saisieCollectiveAModifier({
          ...demande,
          activiteLue: lue(collectif),
          fournisseurs,
        })
      )?.defaultValues.id,
    ).toBe(collectif.id)
  })

  it.each([
    ['introuvable', null],
    ['qui est un accompagnement individuel', individuel],
  ])('ne modifie pas une activité %s', async (_, activite) => {
    expect(
      await saisieCollectiveAModifier({
        ...demande,
        activiteLue: lue(activite),
        fournisseurs,
      }),
    ).toBeNull()
  })

  it('duplique l’atelier vers une nouvelle saisie', async () => {
    expect(
      await cheminDeDuplicationCollective({
        ...demande,
        activiteLue: lue(collectif),
      }),
    ).toMatch(/^\/coop\/mes-activites\/cra\/collectif\?v=/)
  })

  it('ne duplique pas une activité introuvable', async () => {
    expect(
      await cheminDeDuplicationCollective({
        ...demande,
        activiteLue: lue(null),
      }),
    ).toBeNull()
  })
})
