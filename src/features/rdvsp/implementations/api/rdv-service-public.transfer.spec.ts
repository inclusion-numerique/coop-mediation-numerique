import { describe, expect, it } from 'vitest'
import {
  JetonAcces,
  JetonRafraichissement,
  type JetonsOAuth,
  PorteeOAuth,
} from '../../domain/compte/jetons-oauth'
import { RdvAgentId } from '../../domain/identifiants/rdv-agent-id'
import {
  demandeRdvPayload,
  jetonsPayload,
  mePayload,
  rdvPayload,
  usagerPayload,
  webhookUniquePayload,
} from './rdv-service-public.payload'
import {
  agentToDomain,
  demandeRdvToDomain,
  jetonsToDomain,
  organisationToDomain,
  rdvToDomain,
  usagerToDomain,
  webhookToDomain,
} from './rdv-service-public.transfer'

const agentId = RdvAgentId(4242)

const payloadComplet = {
  id: 1,
  uuid: '0e1f2a3b-4c5d-6e7f-8a9b-0c1d2e3f4a5b',
  address: '12 rue de la Paix, 75002 Paris',
  starts_at: '2026-08-18T09:00:00.000Z',
  ends_at: '2026-08-18T10:00:00.000Z',
  duration_in_min: 60,
  status: 'unknown',
  url_for_agents: 'https://rdv.anct.gouv.fr/admin/rdvs/1',
  cancelled_at: null,
  collectif: false,
  name: null,
  max_participants_count: null,
  organisation: {
    id: 7,
    name: 'Médiathèque',
    email: null,
    phone_number: null,
    verticale: null,
  },
  motif: {
    id: 3,
    name: 'Accompagnement numérique',
    collectif: false,
    organisation_id: 7,
    follow_up: true,
    instruction_for_rdv: 'Apportez votre pièce d’identité',
    location_type: 'public_office',
    motif_category: { id: 12 },
  },
  lieu: {
    id: 11,
    name: 'Médiathèque centrale',
    address: '1 place du Marché, 44000 Nantes',
    organisation_id: 7,
    phone_number: '+33240000000',
    single_use: false,
  },
  participations: [
    {
      id: 100,
      status: 'seen',
      send_reminder_notification: true,
      send_lifecycle_notifications: false,
      user: {
        id: 200,
        first_name: 'Jean',
        last_name: 'Dupont',
        email: 'jean.dupont@example.com',
        phone_number: '+33600000000',
        phone_number_formatted: null,
        birth_date: '1980-05-12',
        address: '3 rue des Lilas',
        address_details: 'Bâtiment B',
        affiliation_number: null,
        caisse_affiliation: null,
        birth_name: null,
        responsible_id: null,
        notify_by_email: true,
        notify_by_sms: false,
      },
    },
  ],
}

describe('rdvToDomain', () => {
  const rdv = rdvToDomain(rdvPayload.parse(payloadComplet), agentId)

  it('porte le paramétrage complet du motif', () => {
    expect(rdv.motif).toEqual({
      id: 3,
      nom: 'Accompagnement numérique',
      collectif: false,
      organisationId: 7,
      suivi: true,
      instruction: 'Apportez votre pièce d’identité',
      typeDeLieu: 'public_office',
      categorieId: 12,
    })
  })

  it('porte le lieu', () => {
    expect(rdv.lieu).toEqual({
      id: 11,
      nom: 'Médiathèque centrale',
      adresse: '1 place du Marché, 44000 Nantes',
      organisationId: 7,
      telephone: '+33240000000',
      usageUnique: false,
    })
  })

  it('porte l’usager entier de chaque participation', () => {
    const usager = rdv.participations.at(0)?.usager

    expect(usager?.id).toBe(200)
    expect(usager?.prenom).toBe('Jean')
    expect(usager?.email).toBe('jean.dupont@example.com')
    expect(usager?.dateNaissance).toEqual(new Date('1980-05-12'))
    expect(usager?.coordonnees.complementAdresse).toBe('Bâtiment B')
  })

  it('accepte un rendez-vous sans motif ni lieu', () => {
    const sansEntourage = rdvToDomain(
      rdvPayload.parse({ ...payloadComplet, motif: null, lieu: null }),
      agentId,
    )

    expect(sansEntourage.motif).toBeNull()
    expect(sansEntourage.lieu).toBeNull()
  })

  it('rattache le rendez-vous au compte qui l’a demandé', () => {
    expect(rdv.agentId).toBe(agentId)
  })
})

describe('rdvToDomain, pour un atelier collectif', () => {
  it('porte le nom de l’atelier et sa jauge', () => {
    expect(
      rdvToDomain(
        rdvPayload.parse({
          ...payloadComplet,
          collectif: true,
          name: ' Atelier courriel ',
          max_participants_count: 8,
        }),
        agentId,
      ),
    ).toMatchObject({
      collectif: true,
      nom: 'Atelier courriel',
      participantsMax: 8,
    })
  })

  it('accepte un atelier sans nom ni jauge', () => {
    expect(
      rdvToDomain(
        rdvPayload.parse({ ...payloadComplet, collectif: true }),
        agentId,
      ),
    ).toMatchObject({ collectif: true, nom: null, participantsMax: null })
  })

  it('tient pour individuel un rendez-vous qui n’est pas collectif', () => {
    expect(
      rdvToDomain(rdvPayload.parse(payloadComplet), agentId).collectif,
    ).toBe(false)
  })

  it('ne donne ni nom ni jauge à un rendez-vous individuel', () => {
    expect(
      Object.keys(rdvToDomain(rdvPayload.parse(payloadComplet), agentId)),
    ).not.toContain('nom')
  })

  it('tient pour absente l’adresse vide d’un rendez-vous', () => {
    expect(
      rdvToDomain(
        rdvPayload.parse({ ...payloadComplet, address: ' ' }),
        agentId,
      ).adresse,
    ).toBeNull()
  })

  it('porte l’adresse d’un rendez-vous', () => {
    expect(rdvToDomain(rdvPayload.parse(payloadComplet), agentId).adresse).toBe(
      '12 rue de la Paix, 75002 Paris',
    )
  })

  it('tient pour absents l’adresse et le téléphone non renseignés d’un lieu', () => {
    expect(
      rdvToDomain(
        rdvPayload.parse({
          ...payloadComplet,
          lieu: { ...payloadComplet.lieu, address: null, phone_number: null },
        }),
        agentId,
      ).lieu,
    ).toMatchObject({ adresse: null, telephone: null })
  })
})

describe('agentToDomain', () => {
  it('traduit l’agent connecté', () => {
    expect(
      agentToDomain(
        mePayload.parse({
          agent: {
            id: 4242,
            email: ' Agent@Example.com ',
            first_name: 'Camille',
            last_name: 'Martin',
          },
        }).agent,
      ),
    ).toStrictEqual({
      id: 4242,
      email: 'agent@example.com',
      prenom: 'Camille',
      nom: 'Martin',
    })
  })
})

describe('organisationToDomain', () => {
  it('traduit une organisation joignable', () => {
    expect(
      organisationToDomain({
        id: 7,
        name: 'Médiathèque',
        email: 'contact@mediatheque.fr',
        phone_number: '04 00 00 00 00',
        verticale: 'rdv_aide_numerique',
      }),
    ).toStrictEqual({
      id: 7,
      nom: 'Médiathèque',
      email: 'contact@mediatheque.fr',
      telephone: '04 00 00 00 00',
      verticale: 'rdv_aide_numerique',
    })
  })

  it('tient pour absents une adresse invalide et un téléphone vide', () => {
    expect(
      organisationToDomain({
        id: 7,
        name: 'Médiathèque',
        email: 'pas-une-adresse',
        phone_number: ' ',
        verticale: null,
      }),
    ).toMatchObject({ email: null, telephone: null })
  })
})

const usager = {
  id: 200,
  first_name: 'Jean',
  last_name: 'Dupont',
}

describe('usagerToDomain', () => {
  it('traduit un usager joignable, rattaché à un responsable', () => {
    expect(
      usagerToDomain(
        usagerPayload.parse({
          ...usager,
          email: 'jean.dupont@example.com',
          phone_number: '0600000000',
          phone_number_formatted: '06 00 00 00 00',
          responsible_id: 199,
          notify_by_email: true,
          notify_by_sms: true,
        }),
      ),
    ).toMatchObject({
      email: 'jean.dupont@example.com',
      telephone: '0600000000',
      telephoneFormate: '06 00 00 00 00',
      responsableId: 199,
      notifierParEmail: true,
      notifierParSms: true,
    })
  })

  it('tient pour absents les moyens de contact non renseignés', () => {
    expect(usagerToDomain(usagerPayload.parse(usager))).toMatchObject({
      email: null,
      telephone: null,
      telephoneFormate: null,
      responsableId: null,
    })
  })
})

describe('demandeRdvToDomain', () => {
  it('traduit une demande dont le rendez-vous est pris', () => {
    expect(
      demandeRdvToDomain(
        demandeRdvPayload.parse({
          rdv_plan: {
            id: 9,
            user_id: 200,
            url: 'https://rdv.anct.gouv.fr/p/9',
            rdv: { id: 1 },
          },
        }),
      ),
    ).toStrictEqual({
      id: 9,
      usagerId: 200,
      url: 'https://rdv.anct.gouv.fr/p/9',
      rdvId: 1,
    })
  })

  it('traduit une demande dont le rendez-vous reste à prendre', () => {
    expect(
      demandeRdvToDomain(
        demandeRdvPayload.parse({
          rdv_plan: {
            id: 9,
            user_id: 200,
            url: 'https://rdv.anct.gouv.fr/p/9',
          },
        }),
      ).rdvId,
    ).toBeNull()
  })
})

const precedents: JetonsOAuth = {
  acces: JetonAcces('jeton-perime'),
  rafraichissement: JetonRafraichissement('rafraichissement-precedent'),
  expiration: null,
  portee: PorteeOAuth('read'),
}

const maintenant = new Date('2026-08-17T12:00:00.000Z')

describe('jetonsToDomain', () => {
  it('prend les nouveaux jetons et en date l’expiration', () => {
    expect(
      jetonsToDomain(
        jetonsPayload.parse({
          access_token: 'jeton-neuf',
          refresh_token: 'rafraichissement-neuf',
          expires_in: 7200,
          scope: 'write',
        }),
        precedents,
        maintenant,
      ),
    ).toStrictEqual({
      acces: 'jeton-neuf',
      rafraichissement: 'rafraichissement-neuf',
      expiration: new Date('2026-08-17T14:00:00.000Z'),
      portee: 'write',
    })
  })

  it('garde le jeton de rafraîchissement et la portée que RDV Service Public ne renvoie pas', () => {
    expect(
      jetonsToDomain(
        jetonsPayload.parse({ access_token: 'jeton-neuf', expires_in: 7200 }),
        precedents,
        maintenant,
      ),
    ).toMatchObject({
      rafraichissement: 'rafraichissement-precedent',
      portee: 'read',
    })
  })
})

describe('webhookToDomain', () => {
  it('ne garde que les abonnements connus', () => {
    expect(
      webhookToDomain(
        webhookUniquePayload.parse({
          webhook_endpoint: {
            id: 5,
            target_url: 'https://coop.example.fr/webhook',
            organisation_id: 7,
            subscriptions: ['rdv', 'inconnu', 'user'],
          },
        }).webhook_endpoint,
      ),
    ).toStrictEqual({ id: 5, organisationId: 7, abonnements: ['rdv', 'user'] })
  })
})
