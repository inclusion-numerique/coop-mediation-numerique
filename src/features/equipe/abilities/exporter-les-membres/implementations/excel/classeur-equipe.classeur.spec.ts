import { Search, Sort } from '@arckit/resultset'
import type { Workbook } from 'exceljs'
import { describe, expect, it } from 'vitest'
import type { AuteurDExport } from '@/libraries/tableur'
import {
  Courriel,
  type CriteresEquipe,
  FiltreRole,
  FiltreStatut,
} from '../../../../domain'
import { TypeContrat } from '../../domain'
import {
  classeurDesMembresAvec,
  classeurEquipe,
  type MembreExporte,
} from './classeur-equipe.classeur'

const criteresParDefaut: CriteresEquipe = {
  recherche: Search(''),
  statuts: [],
  role: null,
  tri: Sort('statut', 'asc'),
}

const criteresFiltres: CriteresEquipe = {
  recherche: Search('Blanqui'),
  statuts: [FiltreStatut('actifs'), FiltreStatut('archives')],
  role: FiltreRole('mediateur-numerique'),
  tri: Sort('statut', 'asc'),
}

const auteur: AuteurDExport = {
  nom: 'Osmont',
  prenom: 'Ulysse',
  role: 'Coordinateur',
}

const GENERE_LE = new Date('2026-08-06T12:00:00Z')

const membreComplet: MembreExporte = {
  prenom: 'Estelle',
  nom: 'Blanqui',
  role: 'Conseiller numérique',
  contrat: {
    type: TypeContrat('CDD'),
    debut: new Date('2026-01-15T12:00:00Z'),
    fin: new Date('2026-12-31T12:00:00Z'),
  },
  email: 'estelle.blanqui@lot.fr',
  telephone: '+33650219046',
  structureEmployeuse: {
    nom: 'Departement Du Lot Cahors',
    adresse: '1 place Chapou',
    commune: 'Cahors',
    codePostal: '46000',
    codeInsee: '46042',
  },
  statut: 'Actif',
}

const membreVide: MembreExporte = {
  prenom: null,
  nom: null,
  role: 'Médiateur numérique',
  contrat: null,
  email: '',
  telephone: null,
  structureEmployeuse: null,
  statut: 'Invitation',
}

const membreSansDonnees: MembreExporte = {
  ...membreVide,
  prenom: '',
  nom: '',
  structureEmployeuse: {
    nom: '',
    adresse: '',
    commune: '',
    codePostal: '',
    codeInsee: '',
  },
}

const classeurDe = (
  membres: readonly MembreExporte[],
  criteres: CriteresEquipe = criteresParDefaut,
): Workbook =>
  classeurEquipe({ membres, criteres, auteur, genereLe: GENERE_LE })

const feuilleDe = (classeur: Workbook) => classeur.worksheets[0]

const valeursDe = (classeur: Workbook): unknown[][] =>
  (feuilleDe(classeur)?.getSheetValues() ?? [])
    .slice(1)
    .map((ligne) => (Array.isArray(ligne) ? ligne.slice(1) : []))

const derniereLigne = (classeur: Workbook): unknown[] =>
  valeursDe(classeur).at(-1) ?? []

const ENTETES = [
  'Prénom',
  'Nom',
  'Rôle',
  'Type de contrat',
  'Date de début de contrat',
  'Date de fin de contrat',
  'Adresse email',
  'Numéro de téléphone',
  'Structure employeuse - Nom',
  'Structure employeuse - Adresse',
  'Structure employeuse - Commune',
  'Structure employeuse - Code postal',
  'Structure employeuse - Code Insee',
  'Statut',
]

describe('classeur de l’équipe', () => {
  it('écrit les informations de l’export, les filtres puis le tableau des membres', () => {
    expect(valeursDe(classeurDe([membreComplet], criteresFiltres))).toEqual([
      ['Informations export'],
      ['Nom', 'Osmont'],
      ['Prénom', 'Ulysse'],
      ['Rôle', 'Coordinateur'],
      ['Total', 1],
      ["Date d'export", '06/08/2026'],
      ["Heure d'export", '14:00'],
      [],
      ['Filtres'],
      ['Recherche', 'Blanqui'],
      ['Filtres', 'Actifs, Archives, Médiateur numérique'],
      [],
      ['Liste des membres'],
      [''],
      ENTETES,
      [
        'Estelle',
        'Blanqui',
        'Conseiller numérique',
        'CDD',
        '15/01/2026',
        '31/12/2026',
        'estelle.blanqui@lot.fr',
        '06 50 21 90 46',
        'Departement Du Lot Cahors',
        '1 place Chapou',
        'Cahors',
        '46000',
        '46042',
        'Actif',
      ],
    ])
  })

  it('écrit « - » pour une recherche et des filtres absents', () => {
    expect(valeursDe(classeurDe([membreComplet])).slice(9, 11)).toEqual([
      ['Recherche', '-'],
      ['Filtres', '-'],
    ])
  })

  it('énumère tous les statuts filtrés sans rôle', () => {
    expect(
      valeursDe(
        classeurDe([membreComplet], {
          ...criteresParDefaut,
          statuts: [
            FiltreStatut('actifs'),
            FiltreStatut('inactifs'),
            FiltreStatut('invitations'),
            FiltreStatut('archives'),
          ],
        }),
      )[10],
    ).toEqual(['Filtres', 'Actifs, Inactifs, Invitations, Archives'])
  })

  it('nomme le rôle des conseillers numériques filtrés', () => {
    expect(
      valeursDe(
        classeurDe([membreComplet], {
          ...criteresParDefaut,
          role: FiltreRole('conseiller-numerique'),
        }),
      )[10],
    ).toEqual(['Filtres', 'Conseiller numérique'])
  })

  it('écrit « - » pour chaque donnée absente d’un membre', () => {
    expect(derniereLigne(classeurDe([membreVide]))).toEqual([
      '-',
      '-',
      'Médiateur numérique',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      'Invitation',
    ])
  })

  it('écrit « - » pour chaque donnée vide d’un membre, pas une cellule blanche', () => {
    expect(derniereLigne(classeurDe([membreSansDonnees]))).toEqual([
      '-',
      '-',
      'Médiateur numérique',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      'Invitation',
    ])
  })

  it('nomme le contrat de projet en toutes lettres', () => {
    expect(
      derniereLigne(
        classeurDe([
          {
            ...membreComplet,
            contrat: { type: TypeContrat('CDP'), debut: null, fin: null },
          },
        ]),
      ).slice(3, 6),
    ).toEqual(['Contrat de projet', '-', '-'])
  })

  it('écrit « - » pour un type de contrat non communiqué', () => {
    expect(
      derniereLigne(
        classeurDe([
          {
            ...membreComplet,
            contrat: {
              type: TypeContrat('NonCommunique'),
              debut: null,
              fin: null,
            },
          },
        ]),
      )[3],
    ).toBe('-')
  })

  it('pose le tableau des membres sous son séparateur, avec ses en-têtes filtrables et sans total', () => {
    const tableau = feuilleDe(classeurDe([membreComplet]))?.getTable('Membres')

    expect({
      ref: tableau?.ref,
      headerRow: tableau?.headerRow,
      totalsRow: tableau?.totalsRow,
      filtrables: ENTETES.map(
        (_, rang) => tableau?.getColumn(rang).filterButton,
      ),
    }).toEqual({
      ref: 'A15',
      headerRow: true,
      totalsRow: false,
      filtrables: ENTETES.map(() => true),
    })
  })

  it('aligne chaque ligne en haut avec retour à la ligne', () => {
    expect(
      feuilleDe(classeurDe([membreComplet]))?.getRow(16).alignment,
    ).toEqual({ wrapText: true, vertical: 'top' })
  })

  it('ajuste la largeur des colonnes à leur contenu', () => {
    expect(feuilleDe(classeurDe([membreComplet]))?.getColumn(9).width).toBe(26)
  })

  it('titre le classeur', () => {
    expect(classeurDe([]).title).toBe(
      'Mon équipe – La Coop de la médiation numérique',
    )
  })

  it('nomme la feuille de l’équipe', () => {
    expect(feuilleDe(classeurDe([]))?.name).toBe('Équipe')
  })
})

describe('classeur des membres présentés', () => {
  it('présente chaque membre avant de l’écrire', () => {
    expect(
      derniereLigne(
        classeurDesMembresAvec(() => membreVide)({
          membres: [
            {
              ligne: {
                email: Courriel('invite@example.com'),
                statut: { type: 'Invitation', envoyeeLe: GENERE_LE },
                personne: { type: 'SansCompte' },
                structureEmployeuse: { type: 'Inconnue' },
              },
              contrat: null,
            },
          ],
          criteres: criteresParDefaut,
          auteur,
          genereLe: GENERE_LE,
        }),
      )[13],
    ).toBe('Invitation')
  })
})
