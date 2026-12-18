import { describe, expect, it } from 'vitest'
import { RdvAgentId } from '../../domain/identifiants/rdv-agent-id'
import {
  demandeRdvPayload,
  jetonsPayload,
  mePayload,
  organisationsPagePayload,
  rdvPayload,
  rdvsPagePayload,
  statutRdvPayload,
  usagerPayload,
  usagersPagePayload,
  usagerUniquePayload,
  webhooksPagePayload,
  webhookUniquePayload,
} from './rdv-service-public.payload'
import { rdvToDomain } from './rdv-service-public.transfer'

const payloadsRdvCaptures = [
  {
    id: 36_944,
    lieu: {
      id: 1461,
      name: 'Lieu d’exemple 1',
      address: '1 rue de l’Exemple, 75001 Paris',
      single_use: false,
      phone_number: '01 02 03 04 05',
      organisation_id: 878,
    },
    name: null,
    uuid: '7e2661b1-af6c-4602-a16e-72935fcbbac4',
    motif: {
      id: 2350,
      name: 'Suivi de dossier',
      collectif: false,
      follow_up: false,
      location_type: 'public_office',
      motif_category: null,
      organisation_id: 878,
      instruction_for_rdv: 'Instruction d’exemple',
    },
    status: 'seen',
    address: '1 rue de l’Exemple, 75001 Paris',
    context: '',
    ends_at: '2026-08-19T15:30:00.000Z',
    collectif: false,
    starts_at: '2026-08-19T15:00:00.000Z',
    users_count: 1,
    cancelled_at: null,
    organisation: {
      id: 878,
      name: 'Organisation d’exemple',
      email: null,
      verticale: 'rdv_mairie',
      phone_number: null,
    },
    created_by_id: 2732,
    participations: [
      {
        id: 37_515,
        user: {
          id: 10_231,
          email: 'usager1@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:49:13.000Z',
          first_name: 'Usager1',
          phone_number: '+33600000001',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 01',
        },
        status: 'seen',
        send_reminder_notification: true,
        send_lifecycle_notifications: true,
      },
    ],
    url_for_agents: 'https://demo.rdv.anct.gouv.fr/agents/rdvs/36944',
    duration_in_min: 30,
    max_participants_count: null,
  },
  {
    id: 36_945,
    lieu: {
      id: 1461,
      name: 'Lieu d’exemple 1',
      address: '1 rue de l’Exemple, 75001 Paris',
      single_use: false,
      phone_number: '01 02 03 04 05',
      organisation_id: 878,
    },
    name: null,
    uuid: '5ca9fcd1-9122-4cf9-8b25-d4c71425940c',
    motif: {
      id: 2579,
      name: 'Atelier collectif',
      collectif: true,
      follow_up: false,
      location_type: 'public_office',
      motif_category: null,
      organisation_id: 878,
      instruction_for_rdv: 'Instruction d’exemple',
    },
    status: 'revoked',
    address: '1 rue de l’Exemple, 75001 Paris',
    context: '',
    ends_at: '2026-08-20T08:30:00.000Z',
    collectif: true,
    starts_at: '2026-08-20T08:00:00.000Z',
    users_count: 0,
    cancelled_at: '2026-08-19T12:37:07.000Z',
    organisation: {
      id: 878,
      name: 'Organisation d’exemple',
      email: null,
      verticale: 'rdv_mairie',
      phone_number: null,
    },
    created_by_id: 2732,
    participations: [
      {
        id: 37_517,
        user: {
          id: 10_231,
          email: 'usager1@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:49:13.000Z',
          first_name: 'Usager1',
          phone_number: '+33600000001',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 01',
        },
        status: 'revoked',
        send_reminder_notification: true,
        send_lifecycle_notifications: true,
      },
      {
        id: 37_516,
        user: {
          id: 10_232,
          email: 'usager2@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:50:46.000Z',
          first_name: 'Usager2',
          phone_number: '+33600000002',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 02',
        },
        status: 'revoked',
        send_reminder_notification: true,
        send_lifecycle_notifications: true,
      },
    ],
    url_for_agents: 'https://demo.rdv.anct.gouv.fr/agents/rdvs/36945',
    duration_in_min: 30,
    max_participants_count: null,
  },
  {
    id: 36_946,
    lieu: {
      id: 1461,
      name: 'Lieu d’exemple 1',
      address: '1 rue de l’Exemple, 75001 Paris',
      single_use: false,
      phone_number: '01 02 03 04 05',
      organisation_id: 878,
    },
    name: null,
    uuid: 'cca026ad-db6d-425f-99ee-1c72edc40e3f',
    motif: {
      id: 2350,
      name: 'Suivi de dossier',
      collectif: false,
      follow_up: false,
      location_type: 'public_office',
      motif_category: null,
      organisation_id: 878,
      instruction_for_rdv: 'Instruction d’exemple',
    },
    status: 'excused',
    address: '1 rue de l’Exemple, 75001 Paris',
    context: null,
    ends_at: '2026-08-21T12:45:00.000Z',
    collectif: false,
    starts_at: '2026-08-21T12:00:00.000Z',
    users_count: 0,
    cancelled_at: '2026-08-19T14:00:49.000Z',
    organisation: {
      id: 878,
      name: 'Organisation d’exemple',
      email: null,
      verticale: 'rdv_mairie',
      phone_number: null,
    },
    created_by_id: 2732,
    participations: [
      {
        id: 37_518,
        user: {
          id: 10_231,
          email: 'usager1@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:49:13.000Z',
          first_name: 'Usager1',
          phone_number: '+33600000001',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 01',
        },
        status: 'excused',
        send_reminder_notification: false,
        send_lifecycle_notifications: false,
      },
    ],
    url_for_agents: 'https://demo.rdv.anct.gouv.fr/agents/rdvs/36946',
    duration_in_min: 45,
    max_participants_count: null,
  },
  {
    id: 36_947,
    lieu: {
      id: 1461,
      name: 'Lieu d’exemple 1',
      address: '1 rue de l’Exemple, 75001 Paris',
      single_use: false,
      phone_number: '01 02 03 04 05',
      organisation_id: 878,
    },
    name: null,
    uuid: '01b15c88-38b0-4942-a2dd-416dc7db6022',
    motif: {
      id: 2579,
      name: 'Atelier collectif',
      collectif: true,
      follow_up: false,
      location_type: 'public_office',
      motif_category: null,
      organisation_id: 878,
      instruction_for_rdv: 'Instruction d’exemple',
    },
    status: 'unknown',
    address: '1 rue de l’Exemple, 75001 Paris',
    context: null,
    ends_at: '2026-08-24T10:00:00.000Z',
    collectif: true,
    starts_at: '2026-08-24T09:00:00.000Z',
    users_count: 1,
    cancelled_at: null,
    organisation: {
      id: 878,
      name: 'Organisation d’exemple',
      email: null,
      verticale: 'rdv_mairie',
      phone_number: null,
    },
    created_by_id: 2732,
    participations: [
      {
        id: 37_519,
        user: {
          id: 10_231,
          email: 'usager1@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:49:13.000Z',
          first_name: 'Usager1',
          phone_number: '+33600000001',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 01',
        },
        status: 'unknown',
        send_reminder_notification: false,
        send_lifecycle_notifications: false,
      },
    ],
    url_for_agents: 'https://demo.rdv.anct.gouv.fr/agents/rdvs/36947',
    duration_in_min: 60,
    max_participants_count: null,
  },
  {
    id: 36_948,
    lieu: {
      id: 1461,
      name: 'Lieu d’exemple 1',
      address: '1 rue de l’Exemple, 75001 Paris',
      single_use: false,
      phone_number: '01 02 03 04 05',
      organisation_id: 878,
    },
    name: null,
    uuid: '84ecce46-47e1-4abf-9655-dc6ba7e03cf7',
    motif: {
      id: 2350,
      name: 'Suivi de dossier',
      collectif: false,
      follow_up: false,
      location_type: 'public_office',
      motif_category: null,
      organisation_id: 878,
      instruction_for_rdv: 'Instruction d’exemple',
    },
    status: 'seen',
    address: '1 rue de l’Exemple, 75001 Paris',
    context: null,
    ends_at: '2026-08-19T15:00:00.000Z',
    collectif: false,
    starts_at: '2026-08-19T14:30:00.000Z',
    users_count: 1,
    cancelled_at: null,
    organisation: {
      id: 878,
      name: 'Organisation d’exemple',
      email: null,
      verticale: 'rdv_mairie',
      phone_number: null,
    },
    created_by_id: 2732,
    participations: [
      {
        id: 37_520,
        user: {
          id: 10_232,
          email: 'usager2@example.org',
          address: null,
          last_name: 'EXEMPLE',
          birth_date: null,
          birth_name: null,
          created_at: '2026-08-19T09:50:46.000Z',
          first_name: 'Usager2',
          phone_number: '+33600000002',
          notify_by_sms: true,
          responsible_id: null,
          address_details: null,
          notify_by_email: true,
          affiliation_number: null,
          caisse_affiliation: null,
          invitation_created_at: null,
          invitation_accepted_at: null,
          phone_number_formatted: '06 00 00 00 02',
        },
        status: 'seen',
        send_reminder_notification: false,
        send_lifecycle_notifications: false,
      },
    ],
    url_for_agents: 'https://demo.rdv.anct.gouv.fr/agents/rdvs/36948',
    duration_in_min: 30,
    max_participants_count: null,
  },
] as const

const AGENT_ID = RdvAgentId(2732)

describe('payloads réels de RDV Service Public', () => {
  it.each(payloadsRdvCaptures.map((payload) => [payload.id, payload] as const))(
    'le rendez-vous %s est accepté par le schéma',
    (_id, payload) => {
      const analyse = rdvPayload.safeParse(payload)

      expect(analyse.error?.issues ?? []).toEqual([])
      expect(analyse.success).toBe(true)
    },
  )

  it.each(payloadsRdvCaptures.map((payload) => [payload.id, payload] as const))(
    'le rendez-vous %s se traduit en domaine',
    (_id, payload) => {
      const analyse = rdvPayload.parse(payload)
      const rdv = rdvToDomain(analyse, AGENT_ID)

      expect(rdv.id).toBe(payload.id)
      expect(rdv.organisationId).toBe(payload.organisation.id)
      expect(rdv.participations).toHaveLength(payload.participations.length)
    },
  )

  it('couvre les états que la synchronisation doit distinguer', () => {
    const statuts = new Set(payloadsRdvCaptures.map(({ status }) => status))

    expect(statuts).toEqual(new Set(['unknown', 'seen', 'revoked', 'excused']))
  })

  it('couvre un rendez-vous collectif à plusieurs participations', () => {
    const collectifs = payloadsRdvCaptures.filter(({ collectif }) => collectif)

    expect(collectifs.length).toBeGreaterThan(0)
    expect(
      collectifs.some(({ participations }) => participations.length > 1),
    ).toBe(true)
  })

  it('ne porte aucune donnée personnelle réelle', () => {
    const texte = JSON.stringify(payloadsRdvCaptures)

    expect(texte).not.toMatch(/@(?!example\.org)[\w.-]+\.[a-z]{2,}/i)
    expect(texte).not.toMatch(/\+33(?!600000)\d{9}/)
  })
})

const usager = { id: 200, first_name: 'Jean', last_name: 'Dupont' }

const organisation = { id: 7, name: 'Médiathèque' }

const rdv = {
  id: 1,
  uuid: '0e1f2a3b-4c5d-6e7f-8a9b-0c1d2e3f4a5b',
  starts_at: '2026-08-18T09:00:00.000Z',
  ends_at: '2026-08-18T10:00:00.000Z',
  duration_in_min: 60,
  status: 'unknown',
  url_for_agents: 'https://rdv.anct.gouv.fr/admin/rdvs/1',
  collectif: false,
  organisation,
}

const webhook = {
  id: 5,
  target_url:
    'https://coop-numerique.anct.gouv.fr/api/rdv-service-public/webhook',
  organisation_id: 7,
}

describe('lecture d’un agent', () => {
  it('lit l’agent connecté', () => {
    expect(
      mePayload.parse({
        agent: {
          id: 4242,
          email: 'agent@example.com',
          first_name: 'Camille',
          last_name: 'Martin',
        },
      }),
    ).toStrictEqual({
      agent: {
        id: 4242,
        email: 'agent@example.com',
        first_name: 'Camille',
        last_name: 'Martin',
      },
    })
  })

  it('refuse un agent sans adresse', () => {
    expect(
      mePayload.safeParse({
        agent: { id: 4242, first_name: 'Camille', last_name: 'Martin' },
      }).success,
    ).toBe(false)
  })
})

describe('lecture d’un usager', () => {
  it('tient pour absents les champs que RDV Service Public n’envoie pas', () => {
    expect(usagerPayload.parse(usager)).toStrictEqual({
      ...usager,
      email: null,
      phone_number: null,
      phone_number_formatted: null,
      birth_date: null,
      address: null,
      city_code: null,
      post_code: null,
      city_name: null,
      address_details: null,
      affiliation_number: null,
      caisse_affiliation: null,
      birth_name: null,
      created_at: null,
      invitation_created_at: null,
      invitation_accepted_at: null,
      responsible_id: null,
      notify_by_email: false,
      notify_by_sms: false,
    })
  })

  it('garde les notifications et le responsable envoyés', () => {
    expect(
      usagerPayload.parse({
        ...usager,
        responsible_id: 199,
        notify_by_email: true,
        notify_by_sms: true,
      }),
    ).toMatchObject({
      responsible_id: 199,
      notify_by_email: true,
      notify_by_sms: true,
    })
  })

  it('lit une date de naissance', () => {
    expect(
      usagerPayload.parse({ ...usager, birth_date: '1980-05-12' }).birth_date,
    ).toStrictEqual(new Date('1980-05-12'))
  })

  it('tient pour absente une date illisible', () => {
    expect(
      usagerPayload.parse({ ...usager, created_at: 'hier' }).created_at,
    ).toBeNull()
  })

  it('lit un usager absent de la réponse', () => {
    expect(usagerUniquePayload.parse({})).toStrictEqual({ user: null })
  })
})

describe('lecture d’un rendez-vous', () => {
  it('complète un rendez-vous minimal', () => {
    expect(rdvPayload.parse(rdv)).toStrictEqual({
      ...rdv,
      starts_at: new Date('2026-08-18T09:00:00.000Z'),
      ends_at: new Date('2026-08-18T10:00:00.000Z'),
      address: null,
      users_count: 0,
      context: null,
      created_by_id: null,
      cancelled_at: null,
      name: null,
      max_participants_count: null,
      organisation: {
        ...organisation,
        email: null,
        phone_number: null,
        verticale: null,
      },
      motif: null,
      lieu: null,
      participations: [],
    })
  })

  it('garde les compteurs et l’auteur envoyés', () => {
    expect(
      rdvPayload.parse({
        ...rdv,
        users_count: 3,
        created_by_id: 12,
        max_participants_count: 8,
      }),
    ).toMatchObject({
      users_count: 3,
      created_by_id: 12,
      max_participants_count: 8,
    })
  })

  it('refuse un début de rendez-vous illisible', () => {
    expect(rdvPayload.safeParse({ ...rdv, starts_at: 'demain' }).success).toBe(
      false,
    )
  })

  it('complète un motif minimal', () => {
    expect(
      rdvPayload.parse({
        ...rdv,
        motif: { id: 3, name: 'Accompagnement', organisation_id: 7 },
      }).motif,
    ).toStrictEqual({
      id: 3,
      name: 'Accompagnement',
      organisation_id: 7,
      collectif: false,
      follow_up: false,
      instruction_for_rdv: null,
      location_type: null,
      motif_category: null,
    })
  })

  it('complète un lieu minimal', () => {
    expect(
      rdvPayload.parse({
        ...rdv,
        lieu: { id: 11, name: 'Médiathèque centrale', organisation_id: 7 },
      }).lieu,
    ).toStrictEqual({
      id: 11,
      name: 'Médiathèque centrale',
      organisation_id: 7,
      address: null,
      phone_number: null,
      single_use: false,
    })
  })

  it('lit le statut d’un rendez-vous', () => {
    expect(statutRdvPayload.parse({ status: 'seen' })).toStrictEqual({
      status: 'seen',
    })
  })

  it('refuse un statut inconnu', () => {
    expect(statutRdvPayload.safeParse({ status: 'perdu' }).success).toBe(false)
  })
})

describe('lecture d’une demande de rendez-vous', () => {
  it('lit une demande sans rendez-vous encore pris', () => {
    expect(
      demandeRdvPayload.parse({
        rdv_plan: { id: 9, user_id: 200, url: 'https://rdv.anct.gouv.fr/p/9' },
      }),
    ).toStrictEqual({
      rdv_plan: {
        id: 9,
        user_id: 200,
        url: 'https://rdv.anct.gouv.fr/p/9',
        rdv: null,
      },
    })
  })

  it('refuse un rendez-vous pris sans identifiant entier', () => {
    expect(
      demandeRdvPayload.safeParse({
        rdv_plan: {
          id: 9,
          user_id: 200,
          url: 'https://rdv.anct.gouv.fr/p/9',
          rdv: { id: 'un' },
        },
      }).success,
    ).toBe(false)
  })
})

describe('lecture des jetons', () => {
  it('tient pour absents le jeton de rafraîchissement et la portée non envoyés', () => {
    expect(
      jetonsPayload.parse({ access_token: 'jeton', expires_in: 7200 }),
    ).toStrictEqual({
      access_token: 'jeton',
      expires_in: 7200,
      refresh_token: null,
      scope: null,
    })
  })
})

describe('lecture d’une page de résultats', () => {
  it.each<readonly [string, unknown, number | null]>([
    ['un numéro', 2, 2],
    ['un numéro écrit en texte', '3', 3],
    ['un texte qui n’est pas un numéro', 'fin', null],
    ['une absence', null, null],
  ])('lit comme page suivante %s', (_, next_page, attendu) => {
    expect(rdvsPagePayload.parse({ meta: { next_page } }).meta.next_page).toBe(
      attendu,
    )
  })

  it('n’a pas de page suivante sans méta-données', () => {
    expect(organisationsPagePayload.parse({})).toStrictEqual({
      organisations: [],
      meta: { next_page: null },
    })
  })

  it('lit une page d’usagers vide', () => {
    expect(usagersPagePayload.parse({})).toStrictEqual({
      users: [],
      meta: { next_page: null },
    })
  })

  it('lit une page de rendez-vous vide', () => {
    expect(rdvsPagePayload.parse({}).rdvs).toStrictEqual([])
  })
})

describe('lecture des webhooks', () => {
  it('lit un webhook sans abonnement', () => {
    expect(
      webhookUniquePayload.parse({ webhook_endpoint: webhook }),
    ).toStrictEqual({
      webhook_endpoint: { ...webhook, subscriptions: [] },
    })
  })

  it('refuse un webhook sans identifiant positif', () => {
    expect(
      webhookUniquePayload.safeParse({
        webhook_endpoint: { ...webhook, id: 0 },
      }).success,
    ).toBe(false)
  })

  it('lit une page de webhooks vide', () => {
    expect(webhooksPagePayload.parse({})).toStrictEqual({
      webhook_endpoints: [],
      meta: { next_page: null },
    })
  })
})
