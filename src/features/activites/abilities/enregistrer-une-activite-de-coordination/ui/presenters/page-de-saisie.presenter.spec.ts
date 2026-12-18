import { describe, expect, it } from 'vitest'
import { encodeSerializableState } from '@/libraries/etat-encode'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  NomDeStructure,
  ThematiqueDAnimation,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import {
  cheminDeDuplicationDeCoordination,
  type FournisseursDeLaSaisieDeCoordination,
  nouvelleSaisieDeCoordination,
  saisieDAnimation,
  saisieDEvenement,
  saisieDeCoordinationAModifier,
  saisieDePartenariat,
} from './page-de-saisie.presenter'

const COORDINATEUR = 'c0000000-0000-4000-8000-000000000001'

const commun = {
  id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
  coordinateurId: CoordinateurId(COORDINATEUR),
  date: DateDActivite('2026-06-01'),
  tags: [],
  notes: null,
  creation: new Date('2026-06-01T10:00:00Z'),
  modification: new Date('2026-06-01T10:00:00Z'),
}

const animation: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Animation',
  duree: DureeEnMinutes(60),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(1),
    structures: Effectif(0),
    autresActeurs: Effectif(0),
  },
}

const evenement: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Evenement',
  nom: null,
  typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('GrandPublic') },
  organisateurs: { valeurs: [], autre: null },
  echelon: null,
  participants: Effectif(10),
}

const partenariat: ActiviteDeCoordination = {
  ...commun,
  _tag: 'Partenariat',
  nom: null,
  natures: { valeurs: [], autre: null },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
  ],
  echelon: null,
}

const fournisseurs: FournisseursDeLaSaisieDeCoordination = {
  tagsInitiaux: async () => [],
  visibilitesProposees: [{ _tag: 'Personnel' }, { _tag: 'Departemental' }],
}

const lue = (activite: ActiviteDeCoordination | null) => async () => activite

const demande = { id: commun.id, coordinateurId: COORDINATEUR }

describe('page de saisie d’une activité de coordination', () => {
  it('propose la visibilité départementale', async () => {
    expect(
      (
        await nouvelleSaisieDeCoordination(saisieDAnimation)({
          coordinateurId: COORDINATEUR,
          v: undefined,
          fournisseurs,
        })
      ).visibilitesDeTag,
    ).toEqual(fournisseurs.visibilitesProposees)
  })

  it('part des valeurs de l’adresse pour un nouvel évènement', async () => {
    expect(
      (
        await nouvelleSaisieDeCoordination(saisieDEvenement)({
          coordinateurId: COORDINATEUR,
          v: encodeSerializableState({ nom: 'Forum' }),
          fournisseurs,
        })
      ).defaultValues,
    ).toMatchObject({ nom: 'Forum' })
  })

  it('part d’une structure partenaire vide pour un nouveau partenariat', async () => {
    expect(
      (
        await nouvelleSaisieDeCoordination(saisieDePartenariat)({
          coordinateurId: COORDINATEUR,
          v: undefined,
          fournisseurs,
        })
      ).defaultValues,
    ).toMatchObject({ structuresPartenaires: [{}] })
  })

  it.each([
    ['une animation', saisieDAnimation, animation],
    ['un évènement', saisieDEvenement, evenement],
    ['un partenariat', saisieDePartenariat, partenariat],
  ])('reprend %s à modifier', async (_, saisie, activite) => {
    expect(
      (
        await saisieDeCoordinationAModifier(saisie)({
          ...demande,
          activiteLue: lue(activite),
          fournisseurs,
        })
      )?.defaultValues.id,
    ).toBe(commun.id)
  })

  it.each([
    ['une animation', saisieDAnimation, evenement],
    ['un évènement', saisieDEvenement, partenariat],
    ['un partenariat', saisieDePartenariat, animation],
  ])(
    'ne modifie pas comme %s une activité d’un autre type',
    async (_, saisie, activite) => {
      expect(
        await saisieDeCoordinationAModifier(saisie)({
          ...demande,
          activiteLue: lue(activite),
          fournisseurs,
        }),
      ).toBeNull()
    },
  )

  it('ne cherche pas une activité à l’identifiant invalide', async () => {
    expect(
      await saisieDeCoordinationAModifier(saisieDAnimation)({
        ...demande,
        id: 'x',
        activiteLue: lue(animation),
        fournisseurs,
      }),
    ).toBeNull()
  })

  it('ne modifie pas une activité introuvable', async () => {
    expect(
      await saisieDeCoordinationAModifier(saisieDAnimation)({
        ...demande,
        activiteLue: lue(null),
        fournisseurs,
      }),
    ).toBeNull()
  })

  it('duplique l’activité vers une nouvelle saisie de son type', async () => {
    expect(
      await cheminDeDuplicationDeCoordination(saisieDEvenement)({
        ...demande,
        activiteLue: lue(evenement),
      }),
    ).toMatch(/^\/coop\/mes-activites\/cra\/evenement\?v=/)
  })

  it('ne duplique pas une activité introuvable', async () => {
    expect(
      await cheminDeDuplicationDeCoordination(saisieDEvenement)({
        ...demande,
        activiteLue: lue(null),
      }),
    ).toBeNull()
  })
})
