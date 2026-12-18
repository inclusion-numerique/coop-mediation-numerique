import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  communDeLaSaisie,
  communeSaisie,
  saisieDeMediation,
} from './saisie-de-mediation.validation'

const SaisieDeMediation = z
  .object(saisieDeMediation)
  .transform(
    (saisie, contexte) => communDeLaSaisie(saisie, contexte) ?? z.NEVER,
  )

const ACTIVITE_ID = 'c0000000-0000-4000-8000-000000000001'

const LIEU_ID = 'e0000000-0000-4000-8000-000000000003'

const TAG_ID = 'd0000000-0000-4000-8000-000000000002'

const LYON = { nom: 'Lyon', codePostal: '69001', codeInsee: '69381' }

const saisie = {
  date: '2026-11-03',
  duree: 30,
  typeLieu: 'ADistance',
  thematiques: ['Email'],
}

const commun = (entree: unknown) => SaisieDeMediation.parse(entree)

const erreurs = (entree: unknown) => {
  const resultat = SaisieDeMediation.safeParse(entree)
  return resultat.success
    ? []
    : resultat.error.issues.map(({ path, message }) => ({
        champ: path.join('.'),
        message,
      }))
}

describe('saisie commune aux activités de médiation', () => {
  it('rend une saisie minimale à distance, sans matériel renseigné', () => {
    expect(commun(saisie)).toEqual({
      id: null,
      date: '2026-11-03',
      duree: 30,
      lieu: { _tag: 'ADistance' },
      thematiques: { mediation: ['Email'], demarche: null },
      equipement: { _tag: 'NonRenseigne' },
      tags: [],
      notes: null,
      rdvId: null,
    })
  })

  it('garde l’identifiant, les tags, les notes et le rendez-vous', () => {
    expect(
      commun({
        ...saisie,
        id: ACTIVITE_ID,
        tags: [TAG_ID],
        notes: '<p>Suivi</p>',
        rdvId: 42,
      }),
    ).toMatchObject({
      id: ACTIVITE_ID,
      tags: [TAG_ID],
      notes: '<p>Suivi</p>',
      rdvId: 42,
    })
  })

  it('situe l’activité dans un lieu d’activité', () => {
    expect(
      commun({ ...saisie, typeLieu: 'LieuActivite', lieuActiviteId: LIEU_ID })
        .lieu,
    ).toEqual({ _tag: 'LieuActivite', lieuActiviteId: LIEU_ID })
  })

  it('situe l’activité au domicile, dans une commune', () => {
    expect(
      commun({ ...saisie, typeLieu: 'Domicile', lieuCommune: LYON }).lieu,
    ).toEqual({ _tag: 'Domicile', commune: LYON })
  })

  it('range la précision sous l’aide aux démarches', () => {
    expect(
      commun({
        ...saisie,
        thematiques: ['AideAuxDemarchesAdministratives'],
        precisionsDemarche: 'Demande d’APL',
      }).thematiques,
    ).toEqual({
      mediation: [],
      demarche: { thematiques: [], precision: 'Demande d’APL' },
    })
  })

  it('ignore une précision vide sans aide aux démarches', () => {
    expect(commun({ ...saisie, precisionsDemarche: '' }).thematiques).toEqual({
      mediation: ['Email'],
      demarche: null,
    })
  })

  it('note qu’aucun matériel n’a servi', () => {
    expect(commun({ ...saisie, materiel: ['Aucun'] }).equipement).toEqual({
      _tag: 'AucunMateriel',
    })
  })

  it('liste les matériels utilisés', () => {
    expect(
      commun({ ...saisie, materiel: ['Tablette', 'Ordinateur'] }).equipement,
    ).toEqual({ _tag: 'Materiels', materiels: ['Tablette', 'Ordinateur'] })
  })

  it.each([
    [
      'un lieu d’activité absent',
      { typeLieu: 'LieuActivite' },
      'structure',
      'Veuillez renseigner le lieu d’activité',
    ],
    [
      'une commune absente',
      { typeLieu: 'Autre' },
      'lieuCommuneData',
      'Veuillez renseigner la commune',
    ],
    [
      'une commune invalide',
      { typeLieu: 'Domicile', lieuCommune: { ...LYON, codeInsee: 'x' } },
      'lieuCommuneData',
      'Veuillez renseigner la commune',
    ],
    [
      'une thématique administrative sans aide aux démarches',
      { thematiques: ['Email', 'Logement'] },
      'thematiques',
      'Les thématiques administratives demandent l’aide aux démarches administratives',
    ],
    [
      'une précision sans aide aux démarches',
      { precisionsDemarche: 'Demande d’APL' },
      'precisionsDemarche',
      'La précision demande l’aide aux démarches administratives',
    ],
    [
      'aucune thématique',
      { thematiques: [] },
      'thematiques',
      'Veuillez renseigner au moins une thématique',
    ],
    [
      '« pas de matériel » avec un matériel',
      { materiel: ['Aucun', 'Tablette'] },
      'materiel',
      '« Pas de matériel » ne se combine pas avec un matériel',
    ],
  ])('signale %s', (_, modification, champ, message) => {
    expect(erreurs({ ...saisie, ...modification })).toEqual([
      { champ, message },
    ])
  })

  it('signale ensemble le lieu, les thématiques et le matériel', () => {
    expect(
      erreurs({
        ...saisie,
        typeLieu: 'LieuActivite',
        thematiques: [],
        materiel: ['Aucun', 'Tablette'],
      }).map(({ champ }) => champ),
    ).toEqual(['structure', 'thematiques', 'materiel'])
  })

  it('signale une erreur de saisie propre à la médiation', () => {
    expect(
      SaisieDeMediation.safeParse({ ...saisie, thematiques: [] }).error
        ?.issues[0]?.code,
    ).toBe('custom')
  })
})

describe('commune saisie', () => {
  it('ne rend aucune commune sans saisie', () => {
    expect(communeSaisie(undefined)).toBeNull()
  })

  it('rend la commune saisie', () => {
    expect(communeSaisie(LYON)).toEqual(LYON)
  })
})
