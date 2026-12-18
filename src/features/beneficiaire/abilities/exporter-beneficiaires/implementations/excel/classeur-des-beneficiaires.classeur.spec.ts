import { describe, expect, it } from 'vitest'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { Genre, sexLabels } from '@/features/beneficiaire/domain/genre'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Notes } from '@/features/beneficiaire/domain/notes'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import {
  StatutSocial,
  statutSocialLabels,
} from '@/features/beneficiaire/domain/statut-social'
import {
  TrancheAge,
  trancheAgeLabels,
} from '@/features/beneficiaire/domain/tranche-age'
import type { AuteurDExport } from '@/libraries/tableur'
import { Telephone } from '@/libraries/telephone'
import type { BeneficiaireExportRow } from '../../domain/beneficiaire-a-exporter'
import { classeurDesBeneficiaires } from './classeur-des-beneficiaires.classeur'

const user: AuteurDExport = {
  nom: 'Médiatrice',
  prenom: 'Marie',
  role: 'Médiateur',
}

const beneficiaire: BeneficiaireExportRow = {
  nom: Nom('Dupont'),
  prenom: Prenom('Jean'),
  email: Email('jean@example.com'),
  creation: new Date('2024-01-01'),
  accompagnementsCount: 3,
  notes: null,
  telephone: Telephone('0102030405'),
  anneeNaissance: AnneeNaissance(new Date('2026-06-15T12:00:00.000Z'))(1990),
  trancheAge: TrancheAge('VingtCinqTrenteNeuf'),
  genre: Genre('Masculin'),
  statutSocial: StatutSocial('EnEmploi'),
  communeResidence: CommuneResidence({
    commune: 'Paris',
    codePostal: '75001',
    codeInsee: '75101',
  }),
}

const sansDonnees: BeneficiaireExportRow = {
  ...beneficiaire,
  email: null,
  telephone: null,
  anneeNaissance: null,
  communeResidence: null,
}

const feuille = (
  beneficiaires: readonly BeneficiaireExportRow[],
  recherche?: string,
) =>
  classeurDesBeneficiaires({
    beneficiaires,
    filters: recherche === undefined ? {} : { recherche },
    matchesCount: beneficiaires.length,
    auteur: user,
    worksheetGenerationDate: new Date('2024-06-01T10:00:00.000Z'),
  }).getWorksheet('Bénéficiaires')

const valeurs = (
  beneficiaires: readonly BeneficiaireExportRow[],
  recherche?: string,
) =>
  JSON.parse(
    JSON.stringify(feuille(beneficiaires, recherche)?.getSheetValues()),
  )

const derniereLigne = (beneficiaire: BeneficiaireExportRow) =>
  valeurs([beneficiaire]).at(-1)

describe('classeur des bénéficiaires', () => {
  it('dispose les informations de l’export, les filtres puis le tableau des bénéficiaires', () => {
    expect(valeurs([beneficiaire], 'Dupont')).toEqual([
      null,
      [null, 'Informations export'],
      [null, 'Nom', 'Médiatrice'],
      [null, 'Prénom', 'Marie'],
      [null, 'Rôle', 'Médiateur'],
      [null, 'Total', 1],
      [null, "Date d'export", '01/06/2024'],
      [null, "Heure d'export", '12:00'],
      [],
      [null, 'Filtres'],
      [null, 'Recherche', 'Dupont'],
      [],
      [null, ''],
      [
        null,
        'Nom',
        'Prénom',
        'Année de naissance',
        'Nom de la commune',
        'Code INSEE',
        'Code postal',
        'N° de téléphone',
        'E-mail',
        'Genre',
        'Tranche d’âge',
        'Statut',
        'Nombre d’accompagnements',
        'Notes supplémentaires',
      ],
      [
        null,
        'Dupont',
        'Jean',
        1990,
        'Paris',
        '75101',
        '75001',
        '01 02 03 04 05',
        'jean@example.com',
        sexLabels.Masculin,
        trancheAgeLabels.VingtCinqTrenteNeuf,
        statutSocialLabels.EnEmploi,
        3,
        '',
      ],
    ])
  })

  it('note l’absence de recherche par un tiret', () => {
    expect(valeurs([]).at(10)).toEqual([null, 'Recherche', '-'])
  })

  it('remplace par un tiret les valeurs absentes d’un bénéficiaire', () => {
    expect(derniereLigne(sansDonnees)).toEqual([
      null,
      'Dupont',
      'Jean',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      sexLabels.Masculin,
      trancheAgeLabels.VingtCinqTrenteNeuf,
      statutSocialLabels.EnEmploi,
      3,
      '',
    ])
  })

  it('écrit les notes en texte brut', () => {
    expect(
      derniereLigne({ ...beneficiaire, notes: Notes('<p>Rappeler</p>') }).at(
        -1,
      ),
    ).toBe('Rappeler')
  })

  it('aligne chaque ligne en haut, avec retour à la ligne', () => {
    expect(feuille([beneficiaire])?.getRow(1).alignment).toEqual({
      wrapText: true,
      vertical: 'top',
    })
  })

  it('ajuste la largeur des colonnes à leur contenu', () => {
    expect(feuille([beneficiaire])?.getColumn(1).width).toBeDefined()
  })
})
