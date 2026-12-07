import { describe, expect, it } from 'vitest'
import { communesDuModele } from './communes-du-modele'

describe('communes du modèle d’import', () => {
  it('désigne une commune par son nom quand il est unique', () => {
    expect(
      communesDuModele([
        { codeInsee: '32057', nom: 'Blaziert', codePostal: '32100' },
      ]).lignes,
    ).toEqual([
      { libelle: 'Blaziert', codeInsee: '32057', codePostal: '32100' },
    ])
  })

  it('désigne une commune homonyme par son nom suivi de ses codes postaux', () => {
    expect(
      communesDuModele([
        { codeInsee: '77127', nom: 'Lieusaint', codePostal: '77127' },
        { codeInsee: '50277', nom: 'Lieusaint', codePostal: '50700' },
      ]).lignes,
    ).toEqual([
      {
        libelle: 'Lieusaint (50700)',
        codeInsee: '50277',
        codePostal: '50700',
      },
      {
        libelle: 'Lieusaint (77127)',
        codeInsee: '77127',
        codePostal: '77127',
      },
    ])
  })

  it('range les communes par libellé sans tenir compte des accents ni de la casse', () => {
    expect(
      communesDuModele([
        { codeInsee: '01004', nom: 'Ambérieu-en-Bugey', codePostal: '01500' },
        { codeInsee: '02001', nom: 'abbécourt', codePostal: '02300' },
        { codeInsee: '01002', nom: 'Ambérieux-en-Dombes', codePostal: '01330' },
      ]).lignes,
    ).toEqual([
      { libelle: 'abbécourt', codeInsee: '02001', codePostal: '02300' },
      {
        libelle: 'Ambérieu-en-Bugey',
        codeInsee: '01004',
        codePostal: '01500',
      },
      {
        libelle: 'Ambérieux-en-Dombes',
        codeInsee: '01002',
        codePostal: '01330',
      },
    ])
  })

  it('départage deux libellés égaux à l’accent près par le code INSEE', () => {
    expect(
      communesDuModele([
        { codeInsee: '02002', nom: 'Éguilly', codePostal: '21320' },
        { codeInsee: '02001', nom: 'Eguilly', codePostal: '21320' },
      ]).lignes,
    ).toEqual([
      { libelle: 'Eguilly', codeInsee: '02001', codePostal: '21320' },
      { libelle: 'Éguilly', codeInsee: '02002', codePostal: '21320' },
    ])
  })

  it('indique les codes postaux possibles de chaque nom porté par plusieurs communes, rangés par nom', () => {
    expect(
      communesDuModele([
        { codeInsee: '77127', nom: 'Lieusaint', codePostal: '77127' },
        { codeInsee: '01001', nom: 'Blaziert', codePostal: '32100' },
        { codeInsee: '39274', nom: 'Bois', codePostal: '01410, 39310' },
        { codeInsee: '50277', nom: 'Lieusaint', codePostal: '50700' },
        { codeInsee: '17049', nom: 'Bois', codePostal: '17240' },
      ]).homonymes,
    ).toEqual([
      { nom: 'Bois', codesPostaux: '01410, 39310 ou 17240' },
      { nom: 'Lieusaint', codesPostaux: '77127 ou 50700' },
    ])
  })
})
