import { DETAIL_LONGUEUR_MAXIMALE } from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Schedule } from '@gouvfr-anct/timetable-to-osm-opening-hours'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { horairesVides } from './horaires-d-ouverture'
import {
  AdresseMailSaisie,
  adresseReconnue,
  ComplementAdresseSaisi,
  commentaireAdosseAUnCreneau,
  FicheAccesLibreSaisie,
  NomDuLieuSaisi,
  NumeroTelephoneSaisi,
  PresentationDetailSaisi,
  PresentationResumeSaisie,
  PriseRdvSaisie,
  RESUME_MAX_LENGTH,
  SiretSaisi,
  SiteWebSaisi,
  texteFacultatif,
} from './regles-de-saisie'
import type { AdresseSaisie } from './saisie'

const erreurs = (schema: z.ZodType, saisie: unknown) =>
  schema.safeParse(saisie).error?.issues

const lundiMatin: Schedule = {
  ...horairesVides,
  Mo: {
    am: { startTime: '09:00', endTime: '12:00', isOpen: true },
    pm: { startTime: null, endTime: null, isOpen: false },
  },
}

const adresseBan = {
  nom: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
  codeInsee: '17299',
  latitude: 45.94,
  longitude: -0.96,
}

const SaisieDeLAdresse = z
  .custom<{ adresseBan?: AdresseSaisie }>()
  .refine(...adresseReconnue)

const SaisieDesHoraires = z
  .object({
    openingHours: z.custom<Schedule>().optional(),
    horairesComment: z.string().nullish(),
  })
  .refine(...commentaireAdosseAUnCreneau)

describe('présentation détaillée saisie', () => {
  it('retire le code qui s’exécuterait à l’affichage', () => {
    expect(
      PresentationDetailSaisi.parse('<p>Accueil</p><script>alert(1)</script>'),
    ).toBe('<p>Accueil</p>')
  })

  it('retire les espaces autour du texte assaini', () => {
    expect(PresentationDetailSaisi.parse('  <p>Accueil</p>  ')).toBe(
      '<p>Accueil</p>',
    )
  })

  it('refuse un texte trop long une fois assaini', () => {
    expect(
      erreurs(
        PresentationDetailSaisi,
        'a'.repeat(DETAIL_LONGUEUR_MAXIMALE + 1),
      ),
    ).toMatchObject([
      {
        path: [],
        message: `Cette description doit faire au plus ${DETAIL_LONGUEUR_MAXIMALE} caractères`,
      },
    ])
  })

  it('refuse un texte trop long avant assainissement, même s’il n’en resterait rien', () => {
    expect(
      erreurs(
        PresentationDetailSaisi,
        '<script></script>'.repeat(DETAIL_LONGUEUR_MAXIMALE),
      ),
    ).toMatchObject([
      {
        path: [],
        message: `Cette description doit faire au plus ${DETAIL_LONGUEUR_MAXIMALE} caractères`,
      },
    ])
  })
})

describe('résumé de la présentation saisi', () => {
  it('retire les espaces autour du résumé', () => {
    expect(PresentationResumeSaisie.parse('  Un tiers-lieu  ')).toBe(
      'Un tiers-lieu',
    )
  })

  it('refuse un résumé trop long', () => {
    expect(
      erreurs(PresentationResumeSaisie, 'a'.repeat(RESUME_MAX_LENGTH + 1)),
    ).toMatchObject([
      {
        path: [],
        message: `Cette description doit faire au plus ${RESUME_MAX_LENGTH} caractères`,
      },
    ])
  })
})

describe('texte facultatif', () => {
  it('retire les espaces autour du texte', () => {
    expect(texteFacultatif.parse('  Sur rendez-vous  ')).toBe('Sur rendez-vous')
  })

  it('refuse un texte de plus de deux mille caractères', () => {
    expect(texteFacultatif.safeParse('a'.repeat(2_001)).success).toBe(false)
  })
})

describe('nom du lieu saisi', () => {
  it('retire les espaces autour du nom', () => {
    expect(NomDuLieuSaisi.parse('  Tiers-lieu du Port  ')).toBe(
      'Tiers-lieu du Port',
    )
  })

  it('refuse un nom fait d’espaces', () => {
    expect(erreurs(NomDuLieuSaisi, '   ')).toMatchObject([
      { path: [], message: 'Veuillez renseigner le nom du lieu d’activité' },
    ])
  })
})

describe('adresse mail saisie', () => {
  it('retire les espaces autour de l’adresse', () => {
    expect(AdresseMailSaisie.parse('  accueil@tiers-lieu.fr  ')).toBe(
      'accueil@tiers-lieu.fr',
    )
  })

  it('refuse ce qui n’est pas une adresse', () => {
    expect(erreurs(AdresseMailSaisie, 'accueil')).toMatchObject([
      {
        path: [],
        message:
          'Veuillez renseigner une adresse email valide. Exemple : prenom.nom@domaine.fr',
      },
    ])
  })
})

describe('règles des champs facultatifs reconnus', () => {
  it.each<[string, z.ZodType, string, string]>([
    [
      'un SIRET dont la clé est fausse',
      SiretSaisi,
      '13002603200017',
      'Le SIRET doit être composé de 14 chiffres et respecter sa clé de contrôle',
    ],
    [
      'un complément qui commence par un tiret',
      ComplementAdresseSaisi,
      '- bâtiment B',
      'Ce complément contient un caractère que le schéma national n’accepte pas : évitez #, %, les guillemets droits (") et un tiret ou une arobase en tête',
    ],
    [
      'un site web qui n’est pas une URL',
      SiteWebSaisi,
      'https://www.exemple.fr|tiers-lieu',
      'Veuillez renseigner une URL valide, ou plusieurs séparées par « | ». Exemple : https://www.exemple.fr',
    ],
    [
      'une fiche hors d’Acceslibre',
      FicheAccesLibreSaisie,
      'https://www.exemple.fr',
      'Veuillez renseigner une URL Acceslibre (https://acceslibre.beta.gouv.fr/...)',
    ],
    [
      'une prise de rendez-vous qui n’est pas une URL',
      PriseRdvSaisie,
      'sur place',
      'Veuillez renseigner une URL de prise de rendez-vous valide. Exemple : https://www.exemple.fr/rendez-vous',
    ],
    [
      'un numéro de téléphone trop court',
      NumeroTelephoneSaisi,
      '0123',
      'Veuillez renseigner un numéro de téléphone français ou d’outre-mer',
    ],
  ])('refusent %s', (_cas, schema, saisie, message) => {
    expect(erreurs(schema, saisie)).toMatchObject([{ path: [], message }])
  })
})

describe('adresse reconnue', () => {
  it('admet une saisie sans adresse', () => {
    expect(SaisieDeLAdresse.safeParse({}).success).toBe(true)
  })

  it('admet une adresse que le schéma national reconnaît', () => {
    expect(SaisieDeLAdresse.safeParse({ adresseBan }).success).toBe(true)
  })

  it('refuse une adresse que le schéma national ne reconnaît pas', () => {
    expect(
      erreurs(SaisieDeLAdresse, {
        adresseBan: { ...adresseBan, codePostal: 'quai' },
      }),
    ).toMatchObject([
      {
        path: ['adresseBan'],
        message:
          'Cette adresse n’est pas reconnue par le schéma national ; choisissez-en une autre',
      },
    ])
  })
})

describe('commentaire des horaires', () => {
  it('s’adosse à un créneau ouvert', () => {
    expect(
      SaisieDesHoraires.safeParse({
        openingHours: lundiMatin,
        horairesComment: 'Fermé le premier lundi',
      }).success,
    ).toBe(true)
  })

  it.each<[string, Schedule | undefined]>([
    ['sans grille', undefined],
    ['avec une grille vide', horairesVides],
  ])('est refusé %s', (_cas, openingHours) => {
    expect(
      erreurs(SaisieDesHoraires, {
        openingHours,
        horairesComment: 'Sur rendez-vous',
      }),
    ).toMatchObject([
      {
        path: ['horairesComment'],
        message:
          'Renseignez au moins un créneau pour ajouter un commentaire aux horaires',
      },
    ])
  })
})
