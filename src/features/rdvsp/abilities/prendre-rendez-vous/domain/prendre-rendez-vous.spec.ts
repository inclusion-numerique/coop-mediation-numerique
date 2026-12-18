import { describe, expect, it } from 'vitest'
import { EchecTechnique, failure, success } from '@/libraries/result'
import type { CompteRdv } from '../../../domain/compte/compte-rdv'
import {
  JetonAcces,
  type JetonsOAuth,
} from '../../../domain/compte/jetons-oauth'
import { AccesRefuse, ApiIndisponible } from '../../../domain/errors'
import { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import { UsagerId } from '../../../domain/identifiants/usager-id'
import { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import {
  EmailExterne,
  NomExterne,
  PrenomExterne,
  TelephoneExterne,
} from '../../../domain/identite'
import {
  type DemandeRdvCreee,
  DemandeRdvId,
  UrlPriseRdv,
  UrlRetour,
} from '../../../domain/rdv/demande-rdv'
import type { Usager } from '../../../domain/usager'
import {
  type BeneficiaireCible,
  BeneficiaireCibleId,
  MediateurProprietaireId,
} from './beneficiaire-cible'
import type { PrendreRendezVousPorts } from './ports'
import { prendreRendezVous } from './prendre-rendez-vous'
import { RefusDeMiseAJour, refusInattendus } from './rendez-vous-demande'

const mediateurId = MediateurProprietaireId(
  'c513c349-46dc-461a-a3dc-a81d53c459b6',
)
const beneficiaireId = BeneficiaireCibleId(
  '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
)
const utilisateurId = UtilisateurCoopId('d10844c6-b6de-402a-a68d-f8328b1d1b0c')
const agentId = RdvAgentId(4242)

const urlDossier = UrlRetour(
  'https://coop.fr/coop/mes-beneficiaires/3f2504e0-4f89-41d3-9a0c-0305e82c3301/accompagnements',
)

const beneficiaire: BeneficiaireCible = {
  id: beneficiaireId,
  mediateurId,
  usagerId: null,
  prenom: PrenomExterne('Jean'),
  nom: NomExterne('Dupont'),
  email: EmailExterne('jean.dupont@example.com'),
  telephone: TelephoneExterne('+33600000000'),
  adresse: '12 rue de la Paix, 75002 Paris',
}

const beneficiaireRattache: BeneficiaireCible = {
  ...beneficiaire,
  usagerId: UsagerId(9001),
}

const beneficiaireSansIdentite: BeneficiaireCible = {
  ...beneficiaire,
  prenom: null,
  nom: null,
  email: null,
  telephone: null,
  adresse: null,
}

const jetons: JetonsOAuth = {
  acces: JetonAcces('jeton-acces'),
  rafraichissement: null,
  expiration: null,
  portee: null,
}

const compteBase = {
  agentId,
  utilisateurId,
  organisationIds: [],
  organisationIdsSansWebhook: [],
  synchroniserDepuis: null,
  derniereSynchro: null,
  inclureRdvsDansActivites: false,
}

const compteLie: CompteRdv = { ...compteBase, _tag: 'lie', jetons }

const creee: DemandeRdvCreee = {
  id: DemandeRdvId(31),
  usagerId: UsagerId(9001),
  url: UrlPriseRdv('https://rdv.anct.gouv.fr/prendre_rdv?invitation=31'),
  rdvId: null,
}

const ports: PrendreRendezVousPorts = {
  beneficiaireADemander: async () => beneficiaire,
  compteDuMediateur: async () => compteLie,
  creerDemandeRdv: async () => success(creee),
  lierUsager: async () => undefined,
  urlDossierBeneficiaire: () => urlDossier,
  usagerDeReference: async () => null,
  champsAEnvoyer: async () => success({}),
  modifierUsager: async () => success(undefined),
}

const maintenant = new Date('2026-11-30T10:00:00.000Z')

const demande = { utilisateurId, mediateurId, beneficiaireId, maintenant }

const usagerDeReference: Usager = {
  id: UsagerId(9001),
  prenom: PrenomExterne('Jean'),
  nom: NomExterne('Dupont'),
  email: EmailExterne('jean.dupont@example.com'),
  telephone: TelephoneExterne('+33600000000'),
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
}

const rattacheEtModifie = (surcharge: Partial<PrendreRendezVousPorts>) =>
  prendreRendezVous({
    ...ports,
    beneficiaireADemander: async () => beneficiaireRattache,
    usagerDeReference: async () => usagerDeReference,
    champsAEnvoyer: async () =>
      success({
        telephone: TelephoneExterne('+33611111111'),
        email: EmailExterne('nouveau@example.com'),
      }),
    ...surcharge,
  })(demande)

const emailDejaConfirme = ApiIndisponible(422, 'email confirmé')

describe('prendre rendez-vous pour un bénéficiaire', () => {
  it('demande un rendez-vous pré-rempli qui revient au dossier d’accompagnement, puis rattache l’usager créé', async () => {
    expect(await prendreRendezVous(ports)(demande)).toEqual(
      success({
        demande: {
          usager: {
            _tag: 'aCreer',
            prenom: 'Jean',
            nom: 'Dupont',
            email: 'jean.dupont@example.com',
            telephone: '+33600000000',
            adresse: '12 rue de la Paix, 75002 Paris',
            dateNaissance: null,
          },
          urlRetour: urlDossier,
          urlDossier,
        },
        creee,
        liaison: { beneficiaire, usagerId: UsagerId(9001) },
        miseAJourDeLUsager: null,
      }),
    )
  })

  it('désigne l’usager déjà rattaché par son seul identifiant, sans identité qui ferait arbitrer RDV Service Public', async () => {
    expect(
      await prendreRendezVous({
        ...ports,
        beneficiaireADemander: async () => beneficiaireRattache,
      })(demande),
    ).toStrictEqual(
      success({
        demande: {
          usager: { _tag: 'existant', id: UsagerId(9001) },
          urlRetour: urlDossier,
          urlDossier,
        },
        creee,
        liaison: {
          beneficiaire: beneficiaireRattache,
          usagerId: UsagerId(9001),
        },
        miseAJourDeLUsager: { envoye: {}, refus: [] },
      }),
    )
  })

  describe('mise à jour de l’usager déjà rattaché', () => {
    it('envoie à RDV ce que la fiche a changé, l’e-mail à part', async () => {
      expect(await rattacheEtModifie({})).toMatchObject(
        success({
          miseAJourDeLUsager: {
            envoye: {
              telephone: '+33611111111',
              email: 'nouveau@example.com',
            },
            refus: [],
          },
        }),
      )
    })

    it('n’envoie que les autres champs quand l’e-mail n’a pas changé', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () =>
            success({ telephone: TelephoneExterne('+33611111111') }),
        }),
      ).toMatchObject(
        success({
          miseAJourDeLUsager: {
            envoye: { telephone: '+33611111111' },
            refus: [],
          },
        }),
      )
    })

    it('rend le refus de l’e-mail d’un usager déjà connecté', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () =>
            success({ email: EmailExterne('nouveau@example.com') }),
          modifierUsager: async () => failure(emailDejaConfirme),
        }),
      ).toMatchObject(
        success({
          miseAJourDeLUsager: { envoye: {}, refus: ['emailDejaConfirme'] },
        }),
      )
    })

    it('ne tient pour un refus de l’e-mail que le refus 422', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () =>
            success({ email: EmailExterne('nouveau@example.com') }),
          modifierUsager: async () =>
            failure(ApiIndisponible(503, 'maintenance')),
        }),
      ).toMatchObject(
        success({
          miseAJourDeLUsager: { envoye: {}, refus: ['rdvIndisponible'] },
        }),
      )
    })

    it('n’envoie aucun e-mail quand seul le téléphone a changé', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () =>
            success({ telephone: TelephoneExterne('+33611111111') }),
        }),
      ).toStrictEqual(
        success({
          demande: {
            usager: { _tag: 'existant', id: UsagerId(9001) },
            urlRetour: urlDossier,
            urlDossier,
          },
          creee,
          liaison: {
            beneficiaire: beneficiaireRattache,
            usagerId: UsagerId(9001),
          },
          miseAJourDeLUsager: {
            envoye: { telephone: TelephoneExterne('+33611111111') },
            refus: [],
          },
        }),
      )
    })

    it('ne tient pas un refus 422 sur les autres champs pour un refus de l’e-mail', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () =>
            success({ telephone: TelephoneExterne('+33611111111') }),
          modifierUsager: async () => failure(emailDejaConfirme),
        }),
      ).toMatchObject(
        success({
          miseAJourDeLUsager: { envoye: {}, refus: ['rdvIndisponible'] },
        }),
      )
    })

    it('demande quand même le rendez-vous quand RDV refuse l’accès à l’usager', async () => {
      expect(
        await rattacheEtModifie({
          modifierUsager: async () => failure(AccesRefuse('/users/9001', null)),
        }),
      ).toMatchObject(
        success({
          creee,
          miseAJourDeLUsager: { envoye: {}, refus: ['accesRefuse'] },
        }),
      )
    })

    it('demande quand même le rendez-vous quand RDV est indisponible', async () => {
      expect(
        await rattacheEtModifie({
          modifierUsager: async () =>
            failure(ApiIndisponible(503, 'maintenance')),
        }),
      ).toMatchObject(
        success({
          creee,
          miseAJourDeLUsager: { envoye: {}, refus: ['rdvIndisponible'] },
        }),
      )
    })

    it('demande quand même le rendez-vous quand la fiche ne peut être lue', async () => {
      expect(
        await rattacheEtModifie({
          champsAEnvoyer: async () => failure(EchecTechnique('panne')),
        }),
      ).toMatchObject(
        success({
          creee,
          miseAJourDeLUsager: { envoye: {}, refus: ['ficheIllisible'] },
        }),
      )
    })

    it('n’envoie rien quand l’usager rattaché n’est plus connu de La Coop', async () => {
      expect(
        await rattacheEtModifie({ usagerDeReference: async () => null }),
      ).toMatchObject(
        success({ miseAJourDeLUsager: { envoye: {}, refus: [] } }),
      )
    })
  })

  it('accepte un bénéficiaire sans identité — RDV Service Public la complétera', async () => {
    expect(
      await prendreRendezVous({
        ...ports,
        beneficiaireADemander: async () => beneficiaireSansIdentite,
      })(demande),
    ).toEqual(
      success({
        demande: {
          usager: {
            _tag: 'aCreer',
            prenom: null,
            nom: null,
            email: null,
            telephone: null,
            adresse: null,
            dateNaissance: null,
          },
          urlRetour: urlDossier,
          urlDossier,
        },
        creee,
        liaison: {
          beneficiaire: beneficiaireSansIdentite,
          usagerId: UsagerId(9001),
        },
        miseAJourDeLUsager: null,
      }),
    )
  })

  it('refuse un bénéficiaire suivi par un autre médiateur', async () => {
    const resultat = await prendreRendezVous({
      ...ports,
      beneficiaireADemander: async () => ({
        ...beneficiaire,
        mediateurId: MediateurProprietaireId(
          '9c858901-8a57-4791-81fe-4c455b099bc9',
        ),
      }),
    })(demande)

    expect(resultat).toEqual(
      failure({ _tag: 'BeneficiaireIntrouvable', id: beneficiaireId }),
    )
  })

  it('rend la même erreur pour un bénéficiaire absent que pour celui d’autrui', async () => {
    const resultat = await prendreRendezVous({
      ...ports,
      beneficiaireADemander: async () => null,
    })(demande)

    expect(resultat).toEqual(
      failure({ _tag: 'BeneficiaireIntrouvable', id: beneficiaireId }),
    )
  })

  it('refuse un médiateur sans compte', async () => {
    const resultat = await prendreRendezVous({
      ...ports,
      compteDuMediateur: async () => null,
    })(demande)

    expect(resultat).toEqual(failure({ _tag: 'CompteNonLie', agentId: null }))
  })

  it('refuse un compte délié', async () => {
    const resultat = await prendreRendezVous({
      ...ports,
      compteDuMediateur: async () => ({
        ...compteBase,
        _tag: 'deconnecte',
        deconnexion: new Date('2026-07-08T00:00:00.000Z'),
      }),
    })(demande)

    expect(resultat).toEqual(failure({ _tag: 'CompteNonLie', agentId }))
  })

  it('remonte l’échec de RDV Service Public', async () => {
    const resultat = await prendreRendezVous({
      ...ports,
      creerDemandeRdv: async () => failure(ApiIndisponible(502, 'Bad Gateway')),
    })(demande)

    expect(resultat).toEqual(
      failure({
        _tag: 'ApiIndisponible',
        statusCode: 502,
        message: 'Bad Gateway',
      }),
    )
  })
})

describe('refus inattendus', () => {
  it('tient pour attendus le refus de l’e-mail d’un usager déjà connecté et celui d’un usager hors des organisations de l’agent', () => {
    expect(
      refusInattendus([
        RefusDeMiseAJour('emailDejaConfirme'),
        RefusDeMiseAJour('accesRefuse'),
        RefusDeMiseAJour('rdvIndisponible'),
      ]),
    ).toStrictEqual(['rdvIndisponible'])
  })
})
