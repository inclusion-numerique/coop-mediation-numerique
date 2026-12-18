import { describe, expect, it } from 'vitest'
import { EchecTechnique, failure, success } from '@/libraries/result'
import type { CompteRdvLie } from '../../../domain/compte/compte-rdv'
import { JetonAcces } from '../../../domain/compte/jetons-oauth'
import { DateDEtat } from '../../../domain/date-d-etat'
import { AccesRefuse, ApiIndisponible } from '../../../domain/errors'
import { MediateurId } from '../../../domain/identifiants/mediateur-id'
import { MotifId } from '../../../domain/identifiants/motif-id'
import { OrganisationId } from '../../../domain/identifiants/organisation-id'
import { ParticipationId } from '../../../domain/identifiants/participation-id'
import { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import { RdvId } from '../../../domain/identifiants/rdv-id'
import { RdvUuid } from '../../../domain/identifiants/rdv-uuid'
import { UsagerId } from '../../../domain/identifiants/usager-id'
import { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import {
  AdresseExterne,
  CodeInseeExterne,
  CodePostalExterne,
  EmailExterne,
  NomDeCommuneExterne,
  NomExterne,
  PrenomExterne,
  TelephoneExterne,
} from '../../../domain/identite'
import { NomAtelier, NomMotif } from '../../../domain/libelle'
import {
  organisationsCiblees,
  toutesOrganisations,
} from '../../../domain/portee-de-synchronisation'
import { AdresseRdv } from '../../../domain/rdv/adresse-rdv'
import { DureeEnMinutes } from '../../../domain/rdv/duree-en-minutes'
import { type Lieu, LieuId, NomLieu } from '../../../domain/rdv/lieu'
import { CategorieMotifId, type Motif } from '../../../domain/rdv/motif'
import type { Participation } from '../../../domain/rdv/participation'
import type { Rdv } from '../../../domain/rdv/rdv'
import { StatutPresence } from '../../../domain/rdv/statut-presence'
import { UrlAgent } from '../../../domain/url-agent'
import type { Usager } from '../../../domain/usager'
import type { EtatConnu, RdvImporte } from './plan-rdvs'
import type { SynchroniserRdvsPorts } from './ports'
import { synchroniserRdvs } from './synchroniser-rdvs'

const usagerFixture = (id: number, surcharge: Partial<Usager>): Usager => ({
  id: UsagerId(id),
  prenom: PrenomExterne('Jean'),
  nom: NomExterne('Dupont'),
  email: EmailExterne('jean.dupont@example.com'),
  telephone: null,
  telephoneFormate: null,
  creation: null,
  invitationCreee: null,
  invitationAcceptee: null,
  dateNaissance: null,
  coordonnees: {
    adresse: null,
    complementAdresse: null,
    numeroAllocataire: null,
    caisseAffiliation: null,
    nomNaissance: null,
    commune: null,
  },
  responsableId: null,
  notifierParEmail: false,
  notifierParSms: false,
  ...surcharge,
})

const motifFixture = (id: number, surcharge: Partial<Motif>): Motif => ({
  id: MotifId(id),
  nom: NomMotif('Accompagnement numérique'),
  collectif: false,
  organisationId: OrganisationId(7),
  suivi: false,
  instruction: null,
  typeDeLieu: null,
  categorieId: null,
  ...surcharge,
})

const lieuFixture = (id: number, surcharge: Partial<Lieu>): Lieu => ({
  id: LieuId(id),
  nom: NomLieu('Médiathèque'),
  adresse: AdresseRdv('1 place du Marché, 44000 Nantes'),
  organisationId: OrganisationId(7),
  telephone: null,
  usageUnique: false,
  ...surcharge,
})

const participationFixture = (
  id: number,
  usager: Usager,
  surcharge: Partial<Participation>,
): Participation => ({
  id: ParticipationId(id),
  usagerId: usager.id,
  usager,
  statutPresence: StatutPresence('unknown'),
  notificationRappel: false,
  notificationsCycleDeVie: false,
  ...surcharge,
})

const rdvFixture = (
  id: number,
  surcharge: Partial<Extract<Rdv, { collectif: false }>>,
): Rdv => ({
  id: RdvId(id),
  uuid: RdvUuid(`00000000-0000-4000-8000-${String(id).padStart(12, '0')}`),
  agentId: RdvAgentId(4242),
  organisationId: OrganisationId(7),
  adresse: AdresseRdv('12 rue de la Paix, 75002 Paris'),
  debut: new Date('2026-08-18T09:00:00.000Z'),
  fin: new Date('2026-08-18T10:00:00.000Z'),
  duree: DureeEnMinutes(60),
  statutPresence: StatutPresence('unknown'),
  urlAgent: UrlAgent(`https://rdv.anct.gouv.fr/admin/rdvs/${id}`),
  nombreParticipants: 1,
  contexte: null,
  creeParId: null,
  annulation: null,
  motif: motifFixture(3, {}),
  lieu: lieuFixture(11, {}),
  participations: [participationFixture(100, usagerFixture(200, {}), {})],
  collectif: false,
  ...surcharge,
})

const compte: CompteRdvLie = {
  _tag: 'lie',
  agentId: RdvAgentId(9546),
  utilisateurId: UtilisateurCoopId('11111111-1111-4111-8111-111111111111'),
  organisationIds: [OrganisationId(3089), OrganisationId(3090)],
  organisationIdsSansWebhook: [],
  synchroniserDepuis: null,
  derniereSynchro: null,
  inclureRdvsDansActivites: false,
  jetons: {
    acces: JetonAcces('acces'),
    rafraichissement: null,
    expiration: null,
    portee: null,
  },
}

const accessible = OrganisationId(3089)
const inaccessible = OrganisationId(3090)
const mediateurId = MediateurId('11111111-1111-4111-8111-111111111112')
const maintenant = new Date('2026-09-01T10:00:00.000Z')
const panne = EchecTechnique('connexion perdue')

const etatInconnu: EtatConnu = {
  rdvs: new Map(),
  motifs: new Map(),
  lieux: new Map(),
  usagers: new Map(),
  suppressions: { rdvs: new Map(), usagers: new Map() },
  ecritsLe: {
    rdvs: new Map(),
    motifs: new Map(),
    lieux: new Map(),
    usagers: new Map(),
  },
}

const dependances: SynchroniserRdvsPorts = {
  listerRdvs: async () => success([]),
  rdvsDejaImportes: async () =>
    success([{ id: RdvId(1), etatLuLe: DateDEtat(null) }]),
  etatConnuDuLot: async () => success(etatInconnu),
  appliquerPlan: async () => success(undefined),
  supprimerRdvs: async () => success(undefined),
  supprimerMotifsOrphelins: async () => success(2),
  lireLesUsagersARapprocher: async () => success([]),
  rapprocherLesBeneficiaires: async () => success({ skipped: [] }),
  propagerLaModificationDUsager: async () => undefined,
}

const passe = {
  compte,
  portee: toutesOrganisations,
  mediateurId,
  tailleLot: 250,
  maintenant,
  organisationsRattachees: [],
}

describe('ramassage des motifs orphelins', () => {
  it('se borne aux organisations du compte quand la passe est complète', async () => {
    expect(await synchroniserRdvs(dependances)(passe)).toMatchObject(
      success({
        motifsOrphelinsDans: [accessible, inaccessible],
        motifs: { deleted: 2 },
      }),
    )
  })

  it('se borne à la portée demandée quand la passe est restreinte', async () => {
    expect(
      await synchroniserRdvs(dependances)({
        ...passe,
        portee: organisationsCiblees([accessible]),
      }),
    ).toMatchObject(success({ motifsOrphelinsDans: [accessible] }))
  })
})

describe('organisation devenue inaccessible pendant un rattrapage', () => {
  it('écarte l’organisation refusée et poursuit la passe sans elle', async () => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () => failure(AccesRefuse('/rdvs', inaccessible)),
      })({ ...passe, portee: organisationsCiblees([inaccessible]) }),
    ).toMatchObject(
      success({
        organisationIdsInaccessibles: [inaccessible],
        motifsOrphelinsDans: [],
        rdvsSupprimes: [RdvId(1)],
      }),
    )
  })

  it('échoue quand une organisation échoue pour une autre raison qu’un refus d’accès', async () => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () =>
          failure(ApiIndisponible(503, 'service indisponible')),
      })({
        ...passe,
        portee: organisationsCiblees([accessible, inaccessible]),
      }),
    ).toEqual(
      failure({
        _tag: 'ApiIndisponible',
        statusCode: 503,
        message: 'service indisponible',
      }),
    )
  })

  it('ne connaît aucune organisation inaccessible sur une passe complète', async () => {
    expect(await synchroniserRdvs(dependances)(passe)).toMatchObject(
      success({ organisationIdsInaccessibles: [] }),
    )
  })
})

describe('échecs techniques', () => {
  it.each<{ cas: string; ports: Partial<SynchroniserRdvsPorts> }>([
    {
      cas: 'la lecture des rendez-vous détenus',
      ports: { rdvsDejaImportes: async () => failure(panne) },
    },
    {
      cas: 'la lecture de l’état connu d’un lot',
      ports: { etatConnuDuLot: async () => failure(panne) },
    },
    {
      cas: 'l’écriture d’un lot',
      ports: { appliquerPlan: async () => failure(panne) },
    },
    {
      cas: 'la suppression des rendez-vous disparus',
      ports: { supprimerRdvs: async () => failure(panne) },
    },
    {
      cas: 'le ramassage des motifs orphelins',
      ports: { supprimerMotifsOrphelins: async () => failure(panne) },
    },
  ])('rend l’échec de $cas', async ({ ports }) => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () => success([rdvFixture(1, {})]),
        ...ports,
      })(passe),
    ).toEqual(failure(panne))
  })
})

describe('échec au milieu des lots', () => {
  it('n’écrit plus rien après le lot en échec', async () => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () => success([rdvFixture(1, {}), rdvFixture(2, {})]),
        etatConnuDuLot: async () => failure(panne),
      })({ ...passe, tailleLot: 1 }),
    ).toEqual(failure(panne))
  })
})

describe('lots suivants après un échec', () => {
  it('n’en planifie plus aucun après un plan qui n’a pu s’appliquer', async () => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () => success([rdvFixture(1, {}), rdvFixture(2, {})]),
        appliquerPlan: async () => failure(panne),
      })({ ...passe, tailleLot: 1 }),
    ).toEqual(failure(panne))
  })
})

describe('rapprochement des bénéficiaires', () => {
  it('rapproche les usagers créés ou mis à jour par chaque lot', async () => {
    expect(
      await synchroniserRdvs({
        ...dependances,
        listerRdvs: async () => success([rdvFixture(1, {})]),
      })(passe),
    ).toMatchObject(
      success({
        rapprochements: [
          { _tag: 'reussi', usagers: [], mediateurId, maintenant, ecartes: 0 },
        ],
      }),
    )
  })
})

const compteSuivi: CompteRdvLie = {
  ...compte,
  synchroniserDepuis: new Date('2026-01-15T00:00:00.000Z'),
}

const etatVide: EtatConnu = etatInconnu

const synchroniserLot = (surcharge: {
  readonly recus: readonly Rdv[]
  readonly connu?: EtatConnu
  readonly enBase?: readonly RdvImporte[]
  readonly tailleLot?: number
  readonly organisationsRattachees?: readonly OrganisationId[]
}) => {
  const { recus, connu, enBase, tailleLot, organisationsRattachees } = {
    connu: etatVide,
    enBase: [],
    tailleLot: 250,
    organisationsRattachees: [],
    ...surcharge,
  }

  return synchroniserRdvs({
    ...dependances,
    listerRdvs: async () => success(recus),
    rdvsDejaImportes: async () => success(enBase),
    etatConnuDuLot: async () => success(connu),
    supprimerMotifsOrphelins: async () => success(0),
  })({
    compte: compteSuivi,
    portee: toutesOrganisations,
    mediateurId,
    tailleLot,
    maintenant,
    organisationsRattachees,
  })
}

const importe = (id: number, ecritLe: Date | null = null): RdvImporte => ({
  id: RdvId(id),
  etatLuLe: DateDEtat(ecritLe),
})

const rdvConnu = (rdv: Rdv): EtatConnu => ({
  ...etatVide,
  rdvs: new Map([[rdv.id, rdv]]),
})

const motifConnu = (motif: Motif): EtatConnu => ({
  ...etatVide,
  motifs: new Map([[motif.id, motif]]),
})

const lieuConnu = (lieu: Lieu): EtatConnu => ({
  ...etatVide,
  lieux: new Map([[lieu.id, lieu]]),
})

const usagerConnu = (usager: Usager): EtatConnu => ({
  ...etatVide,
  usagers: new Map([[usager.id, usager]]),
})

const atelier = (nom: string): Rdv => ({
  ...rdvFixture(1, {}),
  collectif: true,
  nom: NomAtelier(nom),
  participantsMax: null,
})

describe('plan d’un lot de rendez-vous', () => {
  it('crée tout ce que La Coop ne connaît pas', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
    })

    expect(resultat).toMatchObject(
      success({
        rdvs: { noop: 0, created: 1, updated: 0, deleted: 0, count: 1 },
        usagers: { noop: 0, created: 1, updated: 0, deleted: 0, count: 1 },
        motifs: { noop: 0, created: 1, updated: 0, deleted: 0, count: 1 },
        lieux: { noop: 0, created: 1, updated: 0, deleted: 0, count: 1 },
        organisationIdsInaccessibles: [],
      }),
    )
  })

  it('écarte les rendez-vous qui n’ont pas de motif', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, { motif: null })],
    })

    expect(resultat).toMatchObject(
      success({ motifs: { created: 1, count: 1 } }),
    )
  })

  it('écarte les rendez-vous qui n’ont pas de lieu', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, { lieu: null })],
    })

    expect(resultat).toMatchObject(success({ lieux: { created: 1, count: 1 } }))
  })

  it('remonte les usagers de toutes les participations', async () => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          participations: [
            participationFixture(100, usagerFixture(200, {}), {}),
            participationFixture(101, usagerFixture(201, {}), {}),
          ],
        }),
      ],
    })

    expect(resultat).toMatchObject(
      success({ usagers: { created: 2, count: 2 } }),
    )
  })

  it('dédoublonne un motif, un lieu et un usager portés par plusieurs rendez-vous', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, {})],
    })

    expect(resultat).toMatchObject(
      success({
        rdvs: { created: 2 },
        usagers: { created: 1 },
        motifs: { created: 1 },
        lieux: { created: 1 },
      }),
    )
  })

  it('écarte ce qu’un lot précédent a déjà créé', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, {})],
      tailleLot: 1,
    })

    expect(resultat).toMatchObject(
      success({
        rdvs: { created: 2, count: 2 },
        usagers: { created: 1, count: 1 },
        motifs: { created: 1, count: 1 },
        lieux: { created: 1, count: 1 },
      }),
    )
  })

  it('traite chaque rendez-vous une seule fois quand les lots en portent plusieurs', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, {}), rdvFixture(3, {})],
      tailleLot: 2,
    })

    expect(resultat).toMatchObject(success({ rdvs: { created: 3, count: 3 } }))
  })

  it('écarte ce qu’un lot précédent a déjà trouvé inchangé', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, {})],
      connu: {
        ...etatVide,
        rdvs: new Map(),
        motifs: new Map([[MotifId(3), motifFixture(3, {})]]),
        lieux: new Map([[LieuId(11), lieuFixture(11, {})]]),
        usagers: new Map([[UsagerId(200), usagerFixture(200, {})]]),
      },
      tailleLot: 1,
    })

    expect(resultat).toMatchObject(
      success({
        usagers: { noop: 1, count: 1 },
        motifs: { noop: 1, count: 1 },
        lieux: { noop: 1, count: 1 },
      }),
    )
  })

  it('écarte ce qu’un lot précédent a déjà mis à jour', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(2, {})],
      connu: {
        ...etatVide,
        rdvs: new Map(),
        motifs: new Map([
          [MotifId(3), motifFixture(3, { nom: NomMotif('Ancien motif') })],
        ]),
        lieux: new Map([
          [LieuId(11), lieuFixture(11, { nom: NomLieu('Ancien lieu') })],
        ]),
        usagers: new Map([
          [UsagerId(200), usagerFixture(200, { nom: NomExterne('Durand') })],
        ]),
      },
      tailleLot: 1,
    })

    expect(resultat).toMatchObject(
      success({
        usagers: { updated: 1, count: 1 },
        motifs: { updated: 1, count: 1 },
        lieux: { updated: 1, count: 1 },
      }),
    )
  })

  it('laisse tranquille un rendez-vous identique à ce qui est connu', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: {
        ...etatVide,
        rdvs: new Map([[RdvId(1), rdvFixture(1, {})]]),
        motifs: new Map([[MotifId(3), motifFixture(3, {})]]),
      },
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { noop: 1, updated: 0 }, motifs: { noop: 1 } }),
    )
  })

  it('met à jour un lieu retouché sans toucher aux autres modèles', async () => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          lieu: lieuFixture(11, { nom: NomLieu('Médiathèque rénovée') }),
        }),
      ],
      connu: lieuConnu(lieuFixture(11, {})),
    })

    expect(resultat).toMatchObject(
      success({ lieux: { updated: 1, created: 0 } }),
    )
  })
})

describe('rendez-vous disparus', () => {
  it('supprime ce que La Coop détient et que l’API ne renvoie plus', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {}), rdvFixture(3, {})],
      enBase: [importe(1), importe(2), importe(3)],
    })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 1, count: 2 } }))
  })

  it('ne supprime rien quand tout est confirmé', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      enBase: [importe(1)],
    })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 0 } }))
  })

  it('ne supprime pas un rendez-vous écrit après le début de la passe', async () => {
    const resultat = await synchroniserLot({
      recus: [],
      enBase: [importe(1, new Date('2026-09-01T09:59:30.000Z'))],
    })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 0 } }))
  })

  it('supprime un rendez-vous écrit il y a plus de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [],
      enBase: [importe(1, new Date('2026-09-01T09:54:59.999Z'))],
    })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 1 } }))
  })

  it('supprime tout si l’API ne renvoie plus rien', async () => {
    const resultat = await synchroniserLot({ recus: [], enBase: [importe(1)] })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 1, count: 0 } }))
  })
})

describe('suppressions notifiées pendant la passe', () => {
  const apresLeDebut = new Date('2026-09-01T09:59:30.000Z')
  const avantLeDebut = new Date('2026-09-01T09:58:00.000Z')

  const rdvSupprimeLe = (le: Date): EtatConnu => ({
    ...etatVide,
    suppressions: { rdvs: new Map([[RdvId(1), le]]), usagers: new Map() },
  })

  const usagerSupprimeLe = (le: Date): EtatConnu => ({
    ...etatVide,
    suppressions: { rdvs: new Map(), usagers: new Map([[UsagerId(200), le]]) },
  })

  const avecUnParticipant = rdvFixture(1, {
    participations: [participationFixture(1, usagerFixture(200, {}), {})],
  })

  it('ne recrée pas un rendez-vous supprimé après le début de la passe', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: rdvSupprimeLe(apresLeDebut),
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { created: 0, ignored: 1 } }),
    )
  })

  it('recrée un rendez-vous supprimé avant le début de la passe', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: rdvSupprimeLe(avantLeDebut),
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { created: 1, ignored: 0 } }),
    )
  })

  it('ne recrée pas un usager effacé après le début de la passe', async () => {
    const resultat = await synchroniserLot({
      recus: [avecUnParticipant],
      connu: usagerSupprimeLe(apresLeDebut),
    })

    expect(resultat).toMatchObject(
      success({ usagers: { created: 0, ignored: 1 } }),
    )
  })

  it('retire du rendez-vous la participation d’un usager effacé après le début de la passe', async () => {
    const resultat = await synchroniserLot({
      recus: [avecUnParticipant],
      connu: usagerSupprimeLe(apresLeDebut),
    })

    expect(resultat).toMatchObject(
      success({ lots: [{ rdvs: { aCreer: [{ participations: [] }] } }] }),
    )
  })
})

describe('lignes écrites depuis moins de cinq minutes', () => {
  const ilYAQuatreMinutes = DateDEtat(new Date('2026-09-01T09:56:00.000Z'))
  const ilYASixMinutes = DateDEtat(new Date('2026-09-01T09:54:00.000Z'))

  const rdvEcritLe = (ecritLe: DateDEtat): EtatConnu => ({
    ...rdvConnu(rdvFixture(1, {})),
    ecritsLe: { ...etatVide.ecritsLe, rdvs: new Map([[RdvId(1), ecritLe]]) },
  })

  const usagerEcritLe = (ecritLe: DateDEtat): EtatConnu => ({
    ...usagerConnu(usagerFixture(200, {})),
    ecritsLe: {
      ...etatVide.ecritsLe,
      usagers: new Map([[UsagerId(200), ecritLe]]),
    },
  })

  const statutModifie = rdvFixture(1, {
    statutPresence: StatutPresence('seen'),
  })

  const usagerRenomme = rdvFixture(1, {
    participations: [
      participationFixture(
        1,
        usagerFixture(200, { nom: NomExterne('Durand') }),
        {},
      ),
    ],
  })

  it('ignore un rendez-vous écrit il y a moins de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [statutModifie],
      connu: rdvEcritLe(ilYAQuatreMinutes),
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { updated: 0, ignored: 1 } }),
    )
  })

  it('met à jour un rendez-vous écrit il y a plus de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [statutModifie],
      connu: rdvEcritLe(ilYASixMinutes),
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { updated: 1, ignored: 0 } }),
    )
  })

  it('ignore un usager écrit il y a moins de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [usagerRenomme],
      connu: usagerEcritLe(ilYAQuatreMinutes),
    })

    expect(resultat).toMatchObject(
      success({ usagers: { updated: 0, ignored: 1 } }),
    )
  })

  it('ignore un motif et un lieu écrits il y a moins de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: {
        ...etatVide,
        ecritsLe: {
          ...etatVide.ecritsLe,
          motifs: new Map([[MotifId(3), ilYAQuatreMinutes]]),
          lieux: new Map([[LieuId(11), ilYAQuatreMinutes]]),
        },
      },
    })

    expect(resultat).toMatchObject(
      success({ motifs: { ignored: 1 }, lieux: { ignored: 1 } }),
    )
  })

  it('n’ignore qu’une fois un motif, un lieu et un usager récents portés par deux lots', async () => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          participations: [
            participationFixture(
              1,
              usagerFixture(200, { nom: NomExterne('Durand') }),
              {},
            ),
          ],
        }),
        rdvFixture(2, {
          participations: [
            participationFixture(
              2,
              usagerFixture(200, { nom: NomExterne('Durand') }),
              {},
            ),
          ],
        }),
      ],
      connu: {
        ...usagerConnu(usagerFixture(200, {})),
        ecritsLe: {
          ...etatVide.ecritsLe,
          motifs: new Map([[MotifId(3), ilYAQuatreMinutes]]),
          lieux: new Map([[LieuId(11), ilYAQuatreMinutes]]),
          usagers: new Map([[UsagerId(200), ilYAQuatreMinutes]]),
        },
      },
      tailleLot: 1,
    })

    expect(resultat).toMatchObject(
      success({
        motifs: { ignored: 1 },
        lieux: { ignored: 1 },
        usagers: { ignored: 1 },
      }),
    )
  })

  it('ne rapproche pas un usager écrit il y a moins de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [usagerRenomme],
      connu: usagerEcritLe(ilYAQuatreMinutes),
    })

    expect(resultat).toMatchObject(
      success({ rapprochements: [{ _tag: 'sansObjet' }] }),
    )
  })

  it('ne supprime pas un rendez-vous écrit il y a moins de cinq minutes', async () => {
    const resultat = await synchroniserLot({
      recus: [],
      enBase: [importe(1, new Date('2026-09-01T09:56:00.000Z'))],
    })

    expect(resultat).toMatchObject(success({ rdvs: { deleted: 0 } }))
  })
})

describe('organisation rattachée pendant la passe', () => {
  const dansLaNouvelle = rdvFixture(1, {
    organisationId: OrganisationId(7),
    participations: [participationFixture(1, usagerFixture(200, {}), {})],
  })

  it('compte comme import initial les rendez-vous de l’organisation rattachée', async () => {
    const resultat = await synchroniserLot({
      recus: [dansLaNouvelle],
      organisationsRattachees: [OrganisationId(7)],
    })

    expect(resultat).toMatchObject(
      success({ rdvs: { created: 1, importes: 1 } }),
    )
  })

  it('compte comme import initial les usagers venus seulement de l’organisation rattachée', async () => {
    const resultat = await synchroniserLot({
      recus: [dansLaNouvelle],
      organisationsRattachees: [OrganisationId(7)],
    })

    expect(resultat).toMatchObject(
      success({ usagers: { created: 1, importes: 1 } }),
    )
  })

  it('ne compte pas comme import initial un usager venu aussi d’une organisation déjà suivie', async () => {
    const resultat = await synchroniserLot({
      recus: [
        dansLaNouvelle,
        rdvFixture(2, {
          organisationId: OrganisationId(9),
          participations: [participationFixture(2, usagerFixture(200, {}), {})],
        }),
      ],
      organisationsRattachees: [OrganisationId(7)],
    })

    expect(resultat).toMatchObject(success({ usagers: { importes: 0 } }))
  })

  it('ne compte rien comme import initial sans organisation rattachée', async () => {
    const resultat = await synchroniserLot({ recus: [dansLaNouvelle] })

    expect(resultat).toMatchObject(success({ rdvs: { importes: 0 } }))
  })
})

describe('changement d’un motif', () => {
  it('ne voit rien changer entre deux copies', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: motifConnu(motifFixture(3, {})),
    })

    expect(resultat).toMatchObject(success({ motifs: { noop: 1 } }))
  })

  it.each<[string, Partial<Motif>]>([
    ['le libellé', { nom: NomMotif('Autre motif') }],
    ['le caractère collectif', { collectif: true }],
    ['l’organisation', { organisationId: OrganisationId(9) }],
    ['le suivi', { suivi: true }],
    ['l’instruction', { instruction: 'Munissez-vous de votre pièce' }],
    ['le type de lieu', { typeDeLieu: 'phone' }],
    ['la catégorie', { categorieId: CategorieMotifId(2) }],
  ])('détecte un changement sur %s', async (_, changement) => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, { motif: motifFixture(3, changement) })],
      connu: motifConnu(motifFixture(3, {})),
    })

    expect(resultat).toMatchObject(success({ motifs: { updated: 1 } }))
  })
})

describe('changement d’un lieu', () => {
  it('ne voit rien changer entre deux copies', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: lieuConnu(lieuFixture(11, {})),
    })

    expect(resultat).toMatchObject(success({ lieux: { noop: 1 } }))
  })

  it.each<[string, Partial<Lieu>]>([
    ['le nom', { nom: NomLieu('Autre lieu') }],
    ['l’adresse', { adresse: AdresseRdv('2 rue Neuve, 44000 Nantes') }],
    ['le téléphone', { telephone: TelephoneExterne('+33240000000') }],
    ['l’usage unique', { usageUnique: true }],
    ['l’organisation', { organisationId: OrganisationId(9) }],
  ])('détecte un changement sur %s', async (_, changement) => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, { lieu: lieuFixture(11, changement) })],
      connu: lieuConnu(lieuFixture(11, {})),
    })

    expect(resultat).toMatchObject(success({ lieux: { updated: 1 } }))
  })
})

describe('changement d’un usager', () => {
  it('propage aux fiches liées la modification d’un usager, sans date de modification', async () => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          participations: [
            participationFixture(
              100,
              usagerFixture(200, { nom: NomExterne('Durand') }),
              {},
            ),
          ],
        }),
      ],
      connu: usagerConnu(usagerFixture(200, {})),
    })

    expect(resultat).toMatchObject(
      success({
        modificationsDUsagers: [
          {
            reference: { nom: 'Dupont' },
            recu: { nom: 'Durand' },
            modifieLe: null,
          },
        ],
      }),
    )
  })

  it('ne compare que ce que La Coop partage avec la fiche bénéficiaire', async () => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          participations: [
            participationFixture(
              100,
              usagerFixture(200, { notifierParSms: true }),
              {},
            ),
          ],
        }),
      ],
      connu: usagerConnu(usagerFixture(200, {})),
    })

    expect(resultat).toMatchObject(success({ usagers: { noop: 1 } }))
  })

  it.each<[string, Partial<Usager>]>([
    ['le prénom', { prenom: PrenomExterne('Jeanne') }],
    ['le nom', { nom: NomExterne('Durand') }],
    ['l’e-mail', { email: EmailExterne('autre@example.com') }],
    ['le téléphone', { telephone: TelephoneExterne('0611223344') }],
    ['la date de naissance', { dateNaissance: new Date('1980-01-01') }],
    ['le responsable', { responsableId: UsagerId(199) }],
    [
      'l’adresse',
      {
        coordonnees: {
          ...usagerFixture(200, {}).coordonnees,
          adresse: AdresseExterne('3 rue des Lilas, 44000 Nantes'),
        },
      },
    ],
    [
      'la commune',
      {
        coordonnees: {
          ...usagerFixture(200, {}).coordonnees,
          commune: {
            codeInsee: CodeInseeExterne('44109'),
            codePostal: CodePostalExterne('44000'),
            nom: NomDeCommuneExterne('Nantes'),
          },
        },
      },
    ],
  ])('détecte un changement sur %s', async (_, changement) => {
    const resultat = await synchroniserLot({
      recus: [
        rdvFixture(1, {
          participations: [
            participationFixture(100, usagerFixture(200, changement), {}),
          ],
        }),
      ],
      connu: usagerConnu(usagerFixture(200, {})),
    })

    expect(resultat).toMatchObject(success({ usagers: { updated: 1 } }))
  })
})

describe('changement d’un rendez-vous', () => {
  it.each<[string, Rdv, Rdv]>([
    ['deux copies', rdvFixture(1, {}), rdvFixture(1, {})],
    [
      'deux copies sans lieu',
      rdvFixture(1, { lieu: null }),
      rdvFixture(1, { lieu: null }),
    ],
    [
      'des préférences de notification d’une participation',
      rdvFixture(1, {}),
      rdvFixture(1, {
        participations: [
          participationFixture(100, usagerFixture(200, {}), {
            notificationRappel: true,
          }),
        ],
      }),
    ],
    [
      'l’identité d’un usager, réconciliée par ailleurs',
      rdvFixture(1, {}),
      rdvFixture(1, {
        participations: [
          participationFixture(
            100,
            usagerFixture(200, { nom: NomExterne('Durand') }),
            {},
          ),
        ],
      }),
    ],
  ])('ne voit rien changer avec %s', async (_, connu, recu) => {
    const resultat = await synchroniserLot({
      recus: [recu],
      connu: rdvConnu(connu),
    })

    expect(resultat).toMatchObject(success({ rdvs: { noop: 1, updated: 0 } }))
  })

  it.each<[string, Rdv]>([
    ['le statut', rdvFixture(1, { statutPresence: StatutPresence('seen') })],
    ['la durée', rdvFixture(1, { duree: DureeEnMinutes(30) })],
    [
      'le début',
      rdvFixture(1, { debut: new Date('2026-08-18T14:00:00.000Z') }),
    ],
    ['la fin', rdvFixture(1, { fin: new Date('2026-08-18T11:00:00.000Z') })],
    ['l’organisation', rdvFixture(1, { organisationId: OrganisationId(9) })],
    ['le motif', rdvFixture(1, { motif: motifFixture(4, {}) })],
    ['la disparition du motif', rdvFixture(1, { motif: null })],
    ['le lieu', rdvFixture(1, { lieu: lieuFixture(12, {}) })],
    ['la disparition du lieu', rdvFixture(1, { lieu: null })],
    [
      'un lieu retouché derrière un rendez-vous par ailleurs identique',
      rdvFixture(1, {
        lieu: lieuFixture(11, { nom: NomLieu('Médiathèque rénovée') }),
      }),
    ],
    [
      'un participant en plus',
      rdvFixture(1, {
        participations: [
          participationFixture(100, usagerFixture(200, {}), {}),
          participationFixture(101, usagerFixture(201, {}), {}),
        ],
      }),
    ],
    [
      'un participant remplacé à identifiant de participation égal',
      rdvFixture(1, {
        participations: [participationFixture(100, usagerFixture(999, {}), {})],
      }),
    ],
    [
      'une participation remplacée par une autre',
      rdvFixture(1, {
        participations: [participationFixture(102, usagerFixture(200, {}), {})],
      }),
    ],
    [
      'la présence d’un participant',
      rdvFixture(1, {
        participations: [
          participationFixture(100, usagerFixture(200, {}), {
            statutPresence: StatutPresence('seen'),
          }),
        ],
      }),
    ],
    ['un passage en atelier collectif', atelier('Atelier CV')],
  ])('détecte un changement sur %s', async (_, recu) => {
    const resultat = await synchroniserLot({
      recus: [recu],
      connu: rdvConnu(rdvFixture(1, {})),
    })

    expect(resultat).toMatchObject(success({ rdvs: { updated: 1 } }))
  })

  it('détecte l’apparition d’un motif', async () => {
    const resultat = await synchroniserLot({
      recus: [rdvFixture(1, {})],
      connu: rdvConnu(rdvFixture(1, { motif: null })),
    })

    expect(resultat).toMatchObject(success({ rdvs: { updated: 1 } }))
  })

  it('compare le nom d’atelier des rendez-vous collectifs', async () => {
    const resultat = await synchroniserLot({
      recus: [atelier('Atelier emploi')],
      connu: rdvConnu(atelier('Atelier CV')),
    })

    expect(resultat).toMatchObject(success({ rdvs: { updated: 1 } }))
  })
})

describe('lecture des rendez-vous', () => {
  it('échoue sans rien écrire quand la lecture d’une passe complète échoue', async () => {
    const resultat = await synchroniserRdvs({
      ...dependances,
      listerRdvs: async () => failure(ApiIndisponible(503, 'maintenance')),
    })(passe)

    expect(resultat).toEqual(
      failure({
        _tag: 'ApiIndisponible',
        statusCode: 503,
        message: 'maintenance',
      }),
    )
  })

  it('planifie les rendez-vous d’une passe restreinte à une organisation', async () => {
    const resultat = await synchroniserRdvs({
      ...dependances,
      listerRdvs: async () => success([rdvFixture(1, {})]),
    })({ ...passe, portee: organisationsCiblees([accessible]) })

    expect(resultat).toMatchObject(
      success({
        rdvs: { created: 1, count: 1 },
        organisationIdsInaccessibles: [],
      }),
    )
  })
})
