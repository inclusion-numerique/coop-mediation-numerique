import {
  Adresse,
  Contact,
  Courriel,
  DispositifProgrammeNational,
  DispositifProgrammesNationaux,
  FicheAccesLibre,
  FormationLabel,
  FormationsLabels,
  Frais,
  FraisACharge,
  Horaires,
  Itinerance,
  Itinerances,
  Localisation,
  ModaliteAcces,
  ModaliteAccompagnement,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Pivot,
  Presentation,
  PriseEnChargeSpecifique,
  PrisesEnChargeSpecifiques,
  PublicSpecifiquementAdresse,
  PublicsSpecifiquementAdresses,
  Service,
  Services,
  Typologie,
  Typologies,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import {
  IdsCartographieNationale,
  serialiserIdsCartographieNationale,
} from '../../domain/cartographie-nationale/ids-cartographie-nationale'
import { VisibiliteCartographie } from '../../domain/cartographie-nationale/visibilite-cartographie'
import { BanId } from '../../domain/identifiants/ban-id'
import { LieuId } from '../../domain/identifiants/lieu-id'
import { UtilisateurId } from '../../domain/identifiants/utilisateur-id'
import { NomUsage } from '../../domain/identite-sirene'
import type { Lieu } from '../../domain/lieu'
import {
  ModificationInconnue,
  ModifieParSource,
  ModifieParUtilisateur,
  SourceCartographie,
} from '../../domain/registre/tracabilite'
import { lieuCoopToDomain, lieuFromDomain, lieuToDomain } from './lieu.transfer'
import type { LigneDuLieu, LigneDuLieuCoop } from './ligne-du-lieu.select'
import type { InscriptionPourLaFiche } from './registre/fiche-du-registre.select'

const creation = new Date('2026-01-15T09:00:00Z')
const modification = new Date('2026-08-20T14:30:00Z')

const id = LieuId('550e8400-e29b-41d4-a716-446655440000')
const auteur = UtilisateurId('550e8400-e29b-41d4-a716-446655440001')

const horsDomaine = {
  structureParente: null,
  rna: null,
  nomReferent: null,
  courrielReferent: null,
  telephoneReferent: null,
  v1Imported: null,
  v1StructureId: null,
  v1StructureIdPg: null,
  v1PermanenceId: null,
  activitesCount: 0,
}

const ligne = (lieu: Lieu): LigneDuLieuCoop => ({
  ...lieuFromDomain(lieu),
  ...horsDomaine,
  inscriptionRegistre:
    lieu.idsCartographieNationale == null
      ? null
      : {
          structureCartographieNationaleId: serialiserIdsCartographieNationale(
            lieu.idsCartographieNationale,
          ),
        },
})

const minimal: Lieu = {
  id,
  fiche: {
    nom: Nom('Espace numérique'),
    pivot: null,
    adresse: null,
    localisation: null,
    typologies: Typologies([]),
    contact: Contact({}),
    horaires: null,
    presentation: null,
    services: Services([]),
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
  },
  visibilite: VisibiliteCartographie('NonPublie'),
  idsCartographieNationale: null,
  banId: null,
  identiteSirene: { nomUsage: null, synchronisation: null },
  tracabilite: {
    creation: { date: creation, par: null },
    derniereModification: ModificationInconnue(modification),
    suppression: { _tag: 'Actif' },
  },
}

const maximal: Lieu = {
  id,
  fiche: {
    nom: Nom('La Quincaillerie numérique'),
    pivot: Pivot('55217862900135'),
    adresse: Adresse({
      voie: '12 BIS RUE DE LECLERCQ',
      commune: 'Reims',
      code_postal: '51100',
      code_insee: '51454',
      complement_adresse: 'Le patio du bois de l’Aulne',
    }),
    localisation: Localisation({ latitude: 43.526_09, longitude: 5.414_23 }),
    typologies: Typologies([Typologie.BIB, Typologie.CCAS]),
    contact: Contact({
      telephone: '+33180059880',
      courriels: [Courriel('contact@example.fr')],
      site_web: [
        Url('https://www.example.fr'),
        Url('https://autre.example.fr'),
      ],
    }),
    horaires: Horaires('Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00'),
    presentation: Presentation({
      resume: 'Un résumé',
      detail: 'Un détail plus long',
    }),
    services: Services([
      Service.AideAuxDemarchesAdministratives,
      Service.MaterielInformatiqueAPrixSolidaire,
    ]),
    publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([
      PublicSpecifiquementAdresse.Jeunes,
      PublicSpecifiquementAdresse.Femmes,
    ]),
    priseEnChargeSpecifique: PrisesEnChargeSpecifiques([
      PriseEnChargeSpecifique.Surdite,
    ]),
    modalitesAcces: ModalitesAcces([
      ModaliteAcces.SePresenter,
      ModaliteAcces.PrescriptionParMail,
    ]),
    fraisACharge: FraisACharge([Frais.GratuitSousCondition]),
    itinerance: Itinerances([Itinerance.Itinerant]),
    dispositifProgrammesNationaux: DispositifProgrammesNationaux([
      DispositifProgrammeNational.CertificationPIX,
      DispositifProgrammeNational.PointNumeriqueCAF,
    ]),
    formationsLabels: FormationsLabels([FormationLabel.FormeAMonEspaceSante]),
    autresFormationsLabels: ['Label et la bête'],
    modalitesAccompagnement: ModalitesAccompagnement([
      ModaliteAccompagnement.DansUnAtelier,
    ]),
    ficheAccesLibre: FicheAccesLibre(
      'https://acceslibre.beta.gouv.fr/app/erp/mediatheque',
    ),
    priseRdv: Url('https://rdv.anct.gouv.fr/'),
  },
  visibilite: VisibiliteCartographie('Publie'),
  idsCartographieNationale: IdsCartographieNationale(
    'Coop-numérique_42e98a9e-d1a0-49ec-882a-8676af182a47__Numi_7a063bb1',
  ),
  banId: BanId('80144_0018_00090'),
  identiteSirene: {
    nomUsage: NomUsage('LA QUINCAILLERIE'),
    synchronisation: modification,
  },
  tracabilite: {
    creation: { date: creation, par: auteur },
    derniereModification: ModifieParSource(
      modification,
      SourceCartographie('dora'),
    ),
    suppression: { _tag: 'Actif' },
  },
}

const inscription: InscriptionPourLaFiche = {
  nom: 'Espace numérique du registre',
  nomUsage: null,
  complementAdresse: null,
  visiblePourCartographieNationale: true,
  ficheAccesLibre: null,
  priseRdv: null,
  horaires: null,
  presentationResume: null,
  presentationDetail: null,
  siretALEnrichissement: null,
  structureCartographieNationaleId: null,
  contact: {},
  typologies: [],
  services: [],
  publicsSpecifiquementAdresses: [],
  priseEnChargeSpecifique: [],
  modalitesAcces: [],
  fraisACharge: [],
  itinerance: [],
  dispositifProgrammesNationaux: [],
  formationsLabels: [],
  autresFormationsLabels: [],
  modalitesAccompagnement: [],
  source: null,
  updatedAtCarto: null,
  updatedAtCoop: null,
  updatedAtMin: null,
  adresse: {
    id: 1,
    clefInterop: '51454_3500_00012',
    numeroVoie: 12,
    repetition: null,
    nomVoie: 'rue Foch',
    nomCommune: 'Reims',
    codePostal: '51100',
    codeInsee: '51454',
    codeBan: null,
  },
}

const position = Localisation({ latitude: 49.25, longitude: 4.03 })

const inscrit = (
  lieu: Lieu,
  surcharge: Partial<InscriptionPourLaFiche> = {},
): LigneDuLieu => ({
  ...ligne(lieu),
  inscriptionRegistre: { ...inscription, ...surcharge, position },
})

describe('transfer du lieu', () => {
  it('conserve un lieu minimal', () => {
    expect(lieuCoopToDomain(ligne(minimal))).toEqual(minimal)
  })

  it('conserve un lieu complet', () => {
    expect(lieuCoopToDomain(ligne(maximal))).toEqual(maximal)
  })

  it('ignore un RNA en base, qui n’est plus une immatriculation du lieu', () => {
    expect(lieuCoopToDomain({ ...ligne(minimal), rna: 'W123456789' })).toEqual(
      minimal,
    )
  })

  it('conserve une modification par un utilisateur', () => {
    const parUtilisateur: Lieu = {
      ...minimal,
      tracabilite: {
        ...minimal.tracabilite,
        derniereModification: ModifieParUtilisateur(modification, auteur),
      },
    }

    expect(lieuCoopToDomain(ligne(parUtilisateur))).toEqual(parUtilisateur)
  })

  it('conserve un lieu supprimé', () => {
    const supprime: Lieu = {
      ...minimal,
      tracabilite: {
        ...minimal.tracabilite,
        suppression: { _tag: 'Supprime', date: modification, par: auteur },
      },
    }

    expect(lieuCoopToDomain(ligne(supprime))).toEqual(supprime)
  })

  it('conserve les tokens multiples de la cartographie nationale', () => {
    expect(
      lieuCoopToDomain(ligne(maximal)).idsCartographieNationale,
    ).toHaveLength(2)
  })

  describe('pertes assumées à la relecture de la base', () => {
    it('écarte une adresse que le schéma national refuse', () => {
      const commenceParUnTiret: LigneDuLieuCoop = {
        ...ligne(maximal),
        adresse: '-12 rue de la Paix',
      }

      expect(lieuCoopToDomain(commenceParUnTiret).fiche.adresse).toBeNull()
    })

    it('écarte une adresse dont le code postal est vide', () => {
      const sansCodePostal: LigneDuLieuCoop = {
        ...ligne(maximal),
        codePostal: '',
      }

      expect(lieuCoopToDomain(sansCodePostal).fiche.adresse).toBeNull()
    })

    it('ne retient que les sites web que le standard reconnaît', () => {
      const siteWebMixte: LigneDuLieuCoop = {
        ...ligne(maximal),
        siteWeb: ['https://www.example.fr', 'pas une url du tout'],
      }

      expect(lieuCoopToDomain(siteWebMixte).fiche.contact.site_web).toEqual([
        'https://www.example.fr',
      ])
    })

    it('écarte un téléphone que le standard refuse', () => {
      const telephoneEtranger: LigneDuLieuCoop = {
        ...ligne(maximal),
        telephone: '+49 30 901820',
      }

      expect(
        lieuCoopToDomain(telephoneEtranger).fiche.contact.telephone,
      ).toBeUndefined()
    })
  })

  it('écrit en base les absences d’un lieu minimal en valeurs vides', () => {
    expect(lieuFromDomain(minimal)).toMatchObject({
      adresse: '',
      commune: '',
      codePostal: '',
      courriels: [],
      siteWeb: [],
      derniereModificationParId: null,
      derniereModificationSource: null,
      suppression: null,
      suppressionParId: null,
    })
  })

  it('lit une adresse sans code INSEE ni complément', () => {
    expect(
      lieuCoopToDomain({
        ...ligne(maximal),
        codeInsee: null,
        complementAdresse: null,
      }).fiche.adresse,
    ).toEqual(
      Adresse({
        voie: '12 BIS RUE DE LECLERCQ',
        commune: 'Reims',
        code_postal: '51100',
      }),
    )
  })

  it('ne retient que les courriels que le standard reconnaît', () => {
    expect(
      lieuCoopToDomain({
        ...ligne(maximal),
        courriels: ['contact@example.fr', 'pas un courriel'],
      }).fiche.contact.courriels,
    ).toEqual(['contact@example.fr'])
  })

  it('conserve un lieu supprimé sans auteur connu', () => {
    const supprime: Lieu = {
      ...minimal,
      tracabilite: {
        ...minimal.tracabilite,
        suppression: { _tag: 'Supprime', date: modification, par: null },
      },
    }

    expect(lieuCoopToDomain(ligne(supprime))).toEqual(supprime)
  })
})

describe('transfer du lieu lu avec son inscription au registre', () => {
  it('lit la fiche de la coop quand le lieu n’est pas inscrit', () => {
    expect(
      lieuToDomain({ ...ligne(minimal), inscriptionRegistre: null }),
    ).toEqual(minimal)
  })

  it('lit la fiche au registre, avec le SIRET de la coop et l’adresse du registre', () => {
    expect(lieuToDomain(inscrit(maximal)).fiche).toMatchObject({
      nom: Nom('Espace numérique du registre'),
      pivot: Pivot('55217862900135'),
      adresse: Adresse({
        voie: '12 rue Foch',
        commune: 'Reims',
        code_postal: '51100',
        code_insee: '51454',
      }),
      localisation: position,
    })
  })

  it('prend la clef BAN de l’adresse du registre', () => {
    expect(lieuToDomain(inscrit(maximal)).banId).toBe(BanId('51454_3500_00012'))
  })

  it('prend la visibilité choisie au registre', () => {
    expect(lieuToDomain(inscrit(minimal)).visibilite).toBe(
      VisibiliteCartographie('Publie'),
    )
  })

  it('date la dernière modification de l’écriture tierce plus récente', () => {
    const plusTard = new Date('2026-09-01T08:00:00Z')

    expect(
      lieuToDomain(
        inscrit(minimal, { source: 'dora', updatedAtCarto: plusTard }),
      ).tracabilite.derniereModification,
    ).toEqual(ModifieParSource(plusTard, SourceCartographie('dora')))
  })
})
