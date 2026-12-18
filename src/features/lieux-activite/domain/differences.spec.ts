import {
  Adresse,
  Contact,
  Courriel,
  DispositifProgrammeNational,
  DispositifProgrammesNationaux,
  FormationsLabels,
  FraisACharge,
  Horaires,
  Itinerances,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Presentation,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Service,
  Services,
  Typologies,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { VisibiliteCartographie } from './cartographie-nationale/visibilite-cartographie'
import { differences, sectionsConcernees } from './differences'
import type { Fiche } from './fiche'

const fiche: Fiche = {
  nom: Nom('Espace numérique'),
  pivot: null,
  adresse: Adresse({
    voie: '12 rue de la Paix',
    commune: 'Reims',
    code_postal: '51100',
  }),
  localisation: null,
  typologies: Typologies([]),
  contact: Contact({}),
  horaires: Horaires('Mo 09:00-12:00'),
  presentation: null,
  services: Services([
    Service.AideAuxDemarchesAdministratives,
    Service.ComprehensionDuMondeNumerique,
  ]),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([]),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques([]),
  modalitesAcces: ModalitesAcces([]),
  fraisACharge: FraisACharge([]),
  itinerance: Itinerances([]),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux([]),
  formationsLabels: FormationsLabels([]),
  autresFormationsLabels: [],
  modalitesAccompagnement: ModalitesAccompagnement([]),
  ficheAccesLibre: null,
  priseRdv: null,
}

const publiee = (laFiche: Fiche) => ({
  fiche: laFiche,
  visibilite: VisibiliteCartographie('Publie'),
})

describe('différences entre la fiche de la coop et celle du registre', () => {
  it('ne signale rien entre deux fiches identiques', () => {
    expect(differences(publiee(fiche), publiee({ ...fiche }))).toEqual([])
  })

  it('signale un champ dont la valeur a changé', () => {
    const repris = { ...fiche, nom: Nom('Tiers-lieu du Port') }

    expect(differences(publiee(fiche), publiee(repris))).toMatchObject([
      { champ: 'nom' },
    ])
  })

  it('signale une information EFFACÉE par l’autre source', () => {
    const sansHoraires = { ...fiche, horaires: null }

    expect(differences(publiee(fiche), publiee(sansHoraires))).toMatchObject([
      { champ: 'horaires' },
    ])
  })

  it('ne voit pas de différence dans un ordre de liste différent', () => {
    const memesServices = {
      ...fiche,
      services: Services([
        Service.ComprehensionDuMondeNumerique,
        Service.AideAuxDemarchesAdministratives,
      ]),
    }

    expect(differences(publiee(fiche), publiee(memesServices))).toEqual([])
  })

  it('compare les objets sur leur contenu, pas sur leur identité', () => {
    const memeContact = { ...fiche, contact: Contact({}) }

    expect(differences(publiee(fiche), publiee(memeContact))).toEqual([])
  })

  it('ne voit pas de différence entre deux contacts saisis dans un autre ordre', () => {
    const contact = Contact({
      telephone: '+33180059880',
      courriels: [Courriel('accueil@tiers-lieu.fr')],
    })
    const memeContact = Contact({
      courriels: [Courriel('accueil@tiers-lieu.fr')],
      telephone: '+33180059880',
    })

    expect(
      differences(
        publiee({ ...fiche, contact }),
        publiee({ ...fiche, contact: memeContact }),
      ),
    ).toEqual([])
  })

  it('signale une présentation apparue au registre', () => {
    const presentee = {
      ...fiche,
      presentation: Presentation({ resume: 'Un tiers-lieu' }),
    }

    expect(differences(publiee(fiche), publiee(presentee))).toMatchObject([
      { champ: 'presentation' },
    ])
  })

  it('signale une adresse changée par l’autre source sans la proposer au choix', () => {
    const ailleurs = {
      ...fiche,
      adresse: Adresse({
        voie: '3 avenue de la Gare',
        commune: 'Reims',
        code_postal: '51100',
        code_insee: '51454',
      }),
    }

    expect(differences(publiee(fiche), publiee(ailleurs))).toMatchObject([
      { champ: 'adresse', aTrancher: false },
    ])
  })

  it('ne signale pas la même adresse écrite autrement', () => {
    const memeAdresse = {
      ...fiche,
      adresse: Adresse({
        voie: '12  Rue De La Paix',
        commune: 'Reims',
        code_postal: '51100',
      }),
    }

    expect(differences(publiee(fiche), publiee(memeAdresse))).toEqual([])
  })

  it('ne signale pas une adresse absente des deux côtés', () => {
    const sansAdresse = { ...fiche, adresse: null }

    expect(
      differences(publiee(sansAdresse), publiee({ ...sansAdresse })),
    ).toEqual([])
  })

  it('signale une adresse apparue au registre', () => {
    expect(
      differences(publiee({ ...fiche, adresse: null }), publiee(fiche)),
    ).toMatchObject([{ champ: 'adresse', aTrancher: false }])
  })

  it('signale la même voie dans une autre commune', () => {
    const ailleurs = {
      ...fiche,
      adresse: Adresse({
        voie: '12 rue de la Paix',
        commune: 'Épernay',
        code_postal: '51200',
      }),
    }

    expect(differences(publiee(fiche), publiee(ailleurs))).toMatchObject([
      { champ: 'adresse', aTrancher: false },
    ])
  })

  it('signale une visibilité changée par l’autre source, à trancher', () => {
    expect(
      differences(publiee(fiche), {
        fiche,
        visibilite: VisibiliteCartographie('NonPublie'),
      }),
    ).toMatchObject([{ champ: 'visibilite', aTrancher: true }])
  })

  it('ignore ce qu’aucun formulaire de la coop ne sait écrire', () => {
    const enrichi = {
      ...fiche,
      dispositifProgrammesNationaux: DispositifProgrammesNationaux([
        DispositifProgrammeNational.AidantsConnect,
      ]),
      autresFormationsLabels: ['Label maison'],
    }

    expect(differences(publiee(fiche), publiee(enrichi))).toEqual([])
  })

  it('rend de quoi présenter le choix : les deux valeurs et leur section', () => {
    const repris = { ...fiche, horaires: Horaires('Tu 14:00-18:00') }

    expect(differences(publiee(fiche), publiee(repris))).toEqual([
      {
        champ: 'horaires',
        libelle: 'Horaires',
        section: { _tag: 'InformationsPratiques' },
        aTrancher: true,
        coop: 'Mo 09:00-12:00',
        registre: 'Tu 14:00-18:00',
      },
    ])
  })
})

describe('sections concernées par les différences', () => {
  it('nomme une seule fois chaque section où la fiche diffère', () => {
    const repris = {
      ...fiche,
      nom: Nom('Tiers-lieu du Port'),
      contact: Contact({ telephone: '+33180059880' }),
      horaires: null,
    }

    expect(
      sectionsConcernees(differences(publiee(fiche), publiee(repris))),
    ).toEqual([
      { _tag: 'InformationsGenerales' },
      { _tag: 'InformationsPratiques' },
    ])
  })
})
