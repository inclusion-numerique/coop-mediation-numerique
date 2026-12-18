import { describe, expect, it } from 'vitest'
import { CodeInsee } from '@/libraries/insee'
import {
  ActiviteId,
  AdresseDuLieu,
  Autonomie,
  DateDActivite,
  DureeEnMinutes,
  Genre,
  Materiel,
  NiveauDAtelier,
  NomDeCommune,
  NomDeFamille,
  NomDeStructure,
  NomDeTag,
  Notes,
  PrecisionDeDemarche,
  Prenom,
  SourceDeLActivite,
  StatutSocial,
  StructureDeRedirection,
  ThematiqueRecherchee,
  TitreDAtelier,
  TrancheDAge,
  TypeDeLieu,
} from '../../../../domain'
import {
  type AccompagnementExporte,
  CodesPostaux,
  type CollectifExporte,
  type IndividuelExporte,
} from '../../domain'
import {
  entetesDuClasseur,
  lignesDuClasseur,
  nomAffiche,
  nombreDAccompagnementsExportes,
} from './lignes-du-classeur.presenter'

const AUCUNE_LOCALISATION = {
  commune: null,
  codesPostaux: null,
  codeInsee: null,
}

const accompagnementDeMarie: AccompagnementExporte = {
  beneficiaire: { prenom: Prenom('Marie'), nom: NomDeFamille('Curie') },
  residence: {
    commune: NomDeCommune('Orléans'),
    codesPostaux: CodesPostaux('45100,45000'),
    codeInsee: CodeInsee('45234'),
  },
  genre: Genre('Feminin'),
  trancheDAge: TrancheDAge('SoixanteDixPlus'),
  statutSocial: StatutSocial('Retraite'),
  premierAccompagnement: true,
}

const accompagnementAnonyme: AccompagnementExporte = {
  beneficiaire: { prenom: null, nom: null },
  residence: AUCUNE_LOCALISATION,
  genre: Genre('NonCommunique'),
  trancheDAge: TrancheDAge('NonCommunique'),
  statutSocial: StatutSocial('NonCommunique'),
  premierAccompagnement: false,
}

const individuelExporte: IndividuelExporte = {
  _tag: 'Individuel',
  id: ActiviteId('0b9f1c2d-3e4f-4a5b-8c6d-7e8f9a0b1c2d'),
  date: DateDActivite('2026-03-09'),
  creation: new Date('2026-03-09T10:00:00.000Z'),
  modification: new Date('2026-03-09T10:00:00.000Z'),
  mediateur: {
    prenom: Prenom('Edith'),
    nom: NomDeFamille('Piaf'),
    conseillerNumerique: true,
  },
  typeDeLieu: TypeDeLieu('LieuActivite'),
  lieu: {
    nom: NomDeStructure('Médiathèque'),
    adresse: AdresseDuLieu('1 rue de la République'),
    commune: NomDeCommune('Lyon'),
    codesPostaux: CodesPostaux('69002'),
    codeInsee: CodeInsee('69382'),
  },
  duree: DureeEnMinutes(45),
  equipement: {
    _tag: 'Materiels',
    materiels: [Materiel('Ordinateur'), Materiel('Telephone')],
  },
  thematiques: [
    ThematiqueRecherchee('Email'),
    ThematiqueRecherchee('AideAuxDemarchesAdministratives'),
  ],
  tags: [NomDeTag('Rentrée'), NomDeTag('Quartier')],
  precisionDeDemarche: PrecisionDeDemarche('Carte grise'),
  notes: Notes('<p>Revenir avec le justificatif</p>'),
  source: SourceDeLActivite('Coop'),
  accompagnements: [accompagnementDeMarie],
  autonomie: Autonomie('PartiellementAutonome'),
  orientation: {
    _tag: 'Oriente',
    vers: StructureDeRedirection('Administration'),
  },
}

const collectifExporte: CollectifExporte = {
  _tag: 'Collectif',
  id: ActiviteId('1c0a2d3e-4f5a-4b6c-9d7e-8f9a0b1c2d3e'),
  date: DateDActivite('2026-03-05'),
  creation: new Date('2026-03-05T08:30:00.000Z'),
  modification: new Date('2026-03-06T14:15:00.000Z'),
  mediateur: {
    prenom: Prenom('Georges'),
    nom: NomDeFamille('Moustaki'),
    conseillerNumerique: false,
  },
  typeDeLieu: TypeDeLieu('Autre'),
  lieu: {
    nom: null,
    adresse: null,
    commune: NomDeCommune('Villeurbanne'),
    codesPostaux: CodesPostaux('69100'),
    codeInsee: CodeInsee('69266'),
  },
  duree: DureeEnMinutes(120),
  equipement: { _tag: 'AucunMateriel' },
  thematiques: [ThematiqueRecherchee('ReseauxSociaux')],
  tags: [],
  precisionDeDemarche: null,
  notes: Notes('<p>Atelier complet</p>'),
  source: SourceDeLActivite('ImportV1'),
  accompagnements: [accompagnementDeMarie, accompagnementAnonyme],
  titre: TitreDAtelier('Découvrir les réseaux sociaux'),
  niveau: NiveauDAtelier('Debutant'),
}

const PERSONNEL = { personnel: true, source: false }
const EQUIPE = { personnel: false, source: true }
const PARIS = 'Europe/Paris'

const ligneNommee = (
  colonnes: { personnel: boolean; source: boolean },
  ligne: readonly unknown[],
) =>
  Object.fromEntries(
    entetesDuClasseur(colonnes).map((entete, rang) => [entete, ligne[rang]]),
  )

describe('lignes du classeur des accompagnements', () => {
  it('nomme le bénéficiaire et ses notes dans un export personnel, sans colonnes de médiateur', () => {
    const entetes = entetesDuClasseur(PERSONNEL)
    expect(entetes).toContain('Bénéficiaire')
    expect(entetes).toContain('Notes supplémentaires')
    expect(entetes).not.toContain('Prénom du médiateur')
    expect(entetes).not.toContain('Source de la donnée')
  })

  it('décrit le médiateur et la source dans un export d’équipe, sans nom ni notes de bénéficiaire', () => {
    const entetes = entetesDuClasseur(EQUIPE)
    expect(entetes.slice(3, 7)).toEqual([
      'Prénom du médiateur',
      'Nom du médiateur',
      'Rôle',
      'ID - Conum',
    ])
    expect(entetes).not.toContain('Bénéficiaire')
    expect(entetes).not.toContain('Notes supplémentaires')
    expect(entetes.at(-2)).toBe('Source de la donnée')
    expect(entetes.at(-1)).toBe('ID CRA')
  })

  it('présente un accompagnement individuel cellule par cellule', () => {
    const [ligne] = lignesDuClasseur([individuelExporte], PERSONNEL, PARIS)
    expect(ligneNommee(PERSONNEL, ligne ?? [])).toEqual({
      Date: new Date('2026-03-09T00:00:00.000Z'),
      'Enregistré le': '09/03/2026 à 11:00',
      'Dernière modification le': '',
      Type: 'Accompagnement individuel',
      Participants: 1,
      Bénéficiaire: 'Marie Curie',
      'Canaux d’accompagnement': 'Lieu d’activité',
      'Nom du lieu': 'Médiathèque',
      Adresse: '1 rue de la République',
      Commune: 'Lyon',
      'Code postal': '69002',
      'Code Insee': '69382',
      'Durée (min)': 45,
      'Nom de l’atelier': '',
      'Matériel numérique utilisé': 'Ordinateur\nTéléphone',
      'Thématique(s) d’accompagnement': expect.stringContaining('\n'),
      Tags: 'Rentrée\nQuartier',
      'Nom de la démarche administrative': 'Carte grise',
      'Niveau d’autonomie (ou de l’atelier)': '2/3',
      'Bénéficiaire réorienté': 'Oui',
      'Structure de redirection': 'Administration (mairie, préfecture…)',
      'Commune du bénéficiaire': 'Orléans',
      'Code postal du bénéficiaire': '45100,45000',
      'Code Insee du bénéficiaire': '45234',
      'Genre du bénéficiaire': 'Féminin',
      'Tranche d’âge du bénéficiaire': '70 ans et plus',
      'Statut du bénéficiaire': 'Retraité',
      'Premier accompagnement': 'Oui',
      'Notes supplémentaires': 'Revenir avec le justificatif',
      'ID CRA': individuelExporte.id,
    })
  })

  it('numérote les participants d’un atelier et ne répète pas ses notes', () => {
    const lignes = lignesDuClasseur(
      [collectifExporte],
      { personnel: true, source: true },
      PARIS,
    )
    const nommees = lignes.map((ligne) =>
      ligneNommee({ personnel: true, source: true }, ligne),
    )
    expect(nommees.map((ligne) => ligne['Participants'])).toEqual([
      '1/2',
      '2/2',
    ])
    expect(nommees.map((ligne) => ligne['Bénéficiaire'])).toEqual([
      'Marie Curie',
      'Bénéficiaire anonyme',
    ])
    expect(nommees.map((ligne) => ligne['Notes supplémentaires'])).toEqual([
      'Atelier complet',
      '',
    ])
    expect(nommees[0]).toMatchObject({
      Type: 'Atelier collectif',
      'Nom de l’atelier': 'Découvrir les réseaux sociaux',
      'Matériel numérique utilisé': 'Pas de matériel',
      'Niveau d’autonomie (ou de l’atelier)': '1/3',
      'Bénéficiaire réorienté': '',
      'Structure de redirection': '',
      'Source de la donnée': 'Espace coop (V1)',
      'Dernière modification le': '06/03/2026 à 15:15',
    })
    expect(nommees[1]).toMatchObject({
      'Commune du bénéficiaire': '',
      'Genre du bénéficiaire': 'Non communiqué',
      'Statut du bénéficiaire': 'Non communiqué ou hétérogène',
      'Premier accompagnement': 'Non',
    })
  })

  it('décrit le médiateur dans un export d’équipe', () => {
    const [conseiller] = lignesDuClasseur([individuelExporte], EQUIPE, PARIS)
    const [mediateur] = lignesDuClasseur([collectifExporte], EQUIPE, PARIS)
    expect(ligneNommee(EQUIPE, conseiller ?? [])).toMatchObject({
      'Prénom du médiateur': 'Edith',
      'Nom du médiateur': 'Piaf',
      Rôle: 'Conseiller Numérique',
      'ID - Conum': true,
      'Source de la donnée': 'La Coop de la médiation numérique (V2)',
    })
    expect(ligneNommee(EQUIPE, mediateur ?? [])).toMatchObject({
      Rôle: 'Médiateur',
      'ID - Conum': false,
    })
  })

  it('date l’enregistrement dans le fuseau du demandeur', () => {
    const [ligne] = lignesDuClasseur(
      [individuelExporte],
      PERSONNEL,
      'America/Cayenne',
    )

    expect(ligneNommee(PERSONNEL, ligne ?? [])['Enregistré le']).toBe(
      '09/03/2026 à 07:00',
    )
  })

  it('compte une ligne par accompagnement', () => {
    expect(
      nombreDAccompagnementsExportes([individuelExporte, collectifExporte]),
    ).toBe(3)
    expect(lignesDuClasseur([], PERSONNEL, PARIS)).toEqual([])
  })

  it('nomme un bénéficiaire sans prénom ni nom « Bénéficiaire anonyme »', () => {
    expect(nomAffiche(accompagnementAnonyme.beneficiaire)).toBe(
      'Bénéficiaire anonyme',
    )
  })

  const individuelNonRenseigne: IndividuelExporte = {
    ...individuelExporte,
    mediateur: { prenom: null, nom: null, conseillerNumerique: false },
    typeDeLieu: TypeDeLieu('ADistance'),
    lieu: {
      nom: null,
      adresse: null,
      commune: null,
      codesPostaux: null,
      codeInsee: null,
    },
    equipement: { _tag: 'NonRenseigne' },
    thematiques: [
      ThematiqueRecherchee('Email'),
      ThematiqueRecherchee('AideAuxDemarchesAdministratives'),
    ],
    tags: [],
    precisionDeDemarche: null,
    notes: null,
    accompagnements: [accompagnementAnonyme],
    autonomie: null,
    orientation: { _tag: 'NonOriente' },
  }

  it('laisse vides les cellules non renseignées d’un accompagnement individuel', () => {
    const [ligne] = lignesDuClasseur([individuelNonRenseigne], PERSONNEL, PARIS)

    expect(ligneNommee(PERSONNEL, ligne ?? [])).toMatchObject({
      'Nom du lieu': '',
      Adresse: '',
      Commune: '',
      'Code postal': '',
      'Code Insee': '',
      'Nom de l’atelier': '',
      'Matériel numérique utilisé': '',
      'Thématique(s) d’accompagnement':
        'E-mail\nAide aux démarches administratives',
      Tags: '',
      'Nom de la démarche administrative': '',
      'Niveau d’autonomie (ou de l’atelier)': '',
      'Bénéficiaire réorienté': 'Non',
      'Structure de redirection': '',
      'Commune du bénéficiaire': '',
      'Code postal du bénéficiaire': '',
      'Code Insee du bénéficiaire': '',
      'Notes supplémentaires': '',
    })
  })

  it('laisse vide l’identité d’un médiateur inconnu dans un export d’équipe', () => {
    const [ligne] = lignesDuClasseur([individuelNonRenseigne], EQUIPE, PARIS)

    expect(ligneNommee(EQUIPE, ligne ?? [])).toMatchObject({
      'Prénom du médiateur': '',
      'Nom du médiateur': '',
    })
  })

  it('laisse vide la structure d’une personne orientée sans structure précisée', () => {
    const [ligne] = lignesDuClasseur(
      [{ ...individuelExporte, orientation: { _tag: 'Oriente', vers: null } }],
      PERSONNEL,
      PARIS,
    )

    expect(ligneNommee(PERSONNEL, ligne ?? [])).toMatchObject({
      'Bénéficiaire réorienté': 'Oui',
      'Structure de redirection': '',
    })
  })

  it('laisse vides le nom et le niveau d’un atelier qui ne les précise pas', () => {
    const [ligne] = lignesDuClasseur(
      [{ ...collectifExporte, titre: null, niveau: null }],
      PERSONNEL,
      PARIS,
    )

    expect(ligneNommee(PERSONNEL, ligne ?? [])).toMatchObject({
      'Nom de l’atelier': '',
      'Niveau d’autonomie (ou de l’atelier)': '',
    })
  })
})
