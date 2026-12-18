import { describe, expect, it } from 'vitest'
import {
  type AccompagnementIndividuel,
  ActiviteId,
  Autonomie,
  BeneficiaireId,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  EmployeuseId,
  Genre,
  Materiel,
  MediateurId,
  NomDeFamille,
  Notes,
  PrecisionDeDemarche,
  Prenom,
  StatutSocial,
  StructureDeRedirection,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TrancheDAge,
} from '../../../../domain'
import { EnregistrerUnAccompagnementIndividuelValidation } from '../../action/enregistrer-un-accompagnement-individuel.validation'
import { CraIndividuelValidation } from '../forms/cra-individuel.validation'
import { formulaireDeLAccompagnementIndividuel } from './formulaire-de-l-accompagnement-individuel.presenter'
import { saisieDeLAccompagnementIndividuel } from './saisie-du-formulaire.presenter'

const instant = new Date('2026-11-10T09:00:00.000Z')

const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })

const accompagnement: AccompagnementIndividuel = {
  _tag: 'Individuel',
  id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
  mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
  date: DateDActivite('2026-11-10'),
  duree: DureeEnMinutes(45),
  lieu: { _tag: 'Domicile', commune: lyon },
  thematiques: {
    mediation: [ThematiqueDeMediation('Email')],
    demarche: {
      thematiques: [ThematiqueAdministrative('Logement')],
      precision: PrecisionDeDemarche('Demande d’APL'),
    },
  },
  equipement: { _tag: 'Materiels', materiels: [Materiel('Telephone')] },
  tags: [],
  notes: Notes('<p>À revoir</p>'),
  origine: { _tag: 'Saisie' },
  employeuse: EmployeuseId(1),
  conseillerNumerique: false,
  creation: instant,
  modification: instant,
  beneficiaire: {
    _tag: 'Anonyme',
    dejaAccompagne: true,
    profil: {
      genre: Genre('Feminin'),
      trancheDAge: TrancheDAge('SoixanteDixPlus'),
      statutSocial: StatutSocial('Retraite'),
      residence: lyon,
    },
  },
  autonomie: Autonomie('PartiellementAutonome'),
  orientation: {
    _tag: 'Oriente',
    vers: StructureDeRedirection('Administration'),
  },
}

const affichage = { lieu: null, suivis: [], tags: [], rendezVous: null }

describe('formulaire d’un accompagnement individuel', () => {
  it('rouvre un accompagnement et le réenregistre à l’identique', () => {
    const saisie = EnregistrerUnAccompagnementIndividuelValidation.parse(
      saisieDeLAccompagnementIndividuel(
        CraIndividuelValidation.parse(
          formulaireDeLAccompagnementIndividuel(accompagnement, affichage),
        ),
      ),
    )
    expect(saisie).toEqual({
      id: accompagnement.id,
      date: accompagnement.date,
      duree: accompagnement.duree,
      lieu: accompagnement.lieu,
      thematiques: accompagnement.thematiques,
      equipement: accompagnement.equipement,
      tags: [],
      notes: accompagnement.notes,
      rdvId: null,
      beneficiaire: {
        id: null,
        dejaAccompagne: true,
        profil:
          accompagnement.beneficiaire._tag === 'Anonyme'
            ? accompagnement.beneficiaire.profil
            : null,
      },
      autonomie: accompagnement.autonomie,
      orientation: accompagnement.orientation,
    })
  })

  it('rouvre une personne non orientée', () => {
    const { orienteVersStructure, structureDeRedirection } =
      formulaireDeLAccompagnementIndividuel(
        { ...accompagnement, orientation: { _tag: 'NonOriente' } },
        affichage,
      )
    expect({ orienteVersStructure, structureDeRedirection }).toEqual({
      orienteVersStructure: 'no',
      structureDeRedirection: undefined,
    })
  })

  it('rouvre une orientation sans structure précisée', () => {
    const { orienteVersStructure, structureDeRedirection } =
      formulaireDeLAccompagnementIndividuel(
        { ...accompagnement, orientation: { _tag: 'Oriente', vers: null } },
        affichage,
      )
    expect({ orienteVersStructure, structureDeRedirection }).toEqual({
      orienteVersStructure: 'yes',
      structureDeRedirection: undefined,
    })
  })

  it('rouvre une orientation non renseignée sans réponse', () => {
    expect(
      formulaireDeLAccompagnementIndividuel(
        { ...accompagnement, orientation: { _tag: 'NonRenseignee' } },
        affichage,
      ).orienteVersStructure,
    ).toBeUndefined()
  })

  it('rouvre un bénéficiaire anonyme sans résidence', () => {
    expect(
      formulaireDeLAccompagnementIndividuel(
        {
          ...accompagnement,
          beneficiaire: {
            _tag: 'Anonyme',
            dejaAccompagne: false,
            profil: {
              genre: Genre('NonCommunique'),
              trancheDAge: TrancheDAge('NonCommunique'),
              statutSocial: StatutSocial('NonCommunique'),
              residence: null,
            },
          },
        },
        affichage,
      ).beneficiaire,
    ).toEqual({
      dejaAccompagne: false,
      genre: 'NonCommunique',
      trancheAge: 'NonCommunique',
      statutSocial: 'NonCommunique',
      communeResidence: undefined,
    })
  })

  const suivi = BeneficiaireId('e0000000-0000-4000-8000-000000000001')

  it('rouvre un bénéficiaire suivi avec son nom', () => {
    expect(
      formulaireDeLAccompagnementIndividuel(
        { ...accompagnement, beneficiaire: { _tag: 'Suivi', id: suivi } },
        {
          ...affichage,
          suivis: [
            {
              id: BeneficiaireId('e0000000-0000-4000-8000-000000000002'),
              prenom: Prenom('Alex'),
              nom: NomDeFamille('Durand'),
              residence: null,
              nombreDActivites: Effectif(1),
            },
            {
              id: suivi,
              prenom: Prenom('Camille'),
              nom: NomDeFamille('Martin'),
              residence: null,
              nombreDActivites: Effectif(2),
            },
          ],
        },
      ).beneficiaire,
    ).toEqual({
      id: suivi,
      prenom: 'Camille',
      nom: 'Martin',
      communeResidence: null,
    })
  })

  it('rouvre un bénéficiaire suivi qui n’est plus affiché par son seul identifiant', () => {
    expect(
      formulaireDeLAccompagnementIndividuel(
        { ...accompagnement, beneficiaire: { _tag: 'Suivi', id: suivi } },
        affichage,
      ).beneficiaire,
    ).toEqual({ id: suivi })
  })
})
