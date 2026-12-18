import { z } from 'zod'
import { statutsPresence } from '../../domain/rdv/statut-presence'

const dateExterne = z
  .string()
  .refine((valeur) => !Number.isNaN(Date.parse(valeur)), 'date invalide')
  .transform((valeur) => new Date(valeur))

const dateLisible = (valeur: string): Date | null =>
  Number.isNaN(Date.parse(valeur)) ? null : new Date(valeur)

const dateExterneOptionnelle = z
  .string()
  .nullish()
  // Stryker disable next-line StringLiteral: tout texte de remplacement d'une date absente est une date illisible
  .transform((valeur) => dateLisible(valeur ?? ''))

const texteOptionnel = z
  .string()
  .nullish()
  .transform((valeur) => valeur ?? null)

const booleenOptionnel = z
  .boolean()
  .nullish()
  .transform((valeur) => valeur ?? false)

const statutPresencePayload = z.enum(statutsPresence)

const agentPayload = z.object({
  id: z.number().int(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
})

export const mePayload = z.object({ agent: agentPayload })

const organisationPayload = z.object({
  id: z.number().int(),
  name: z.string(),
  email: texteOptionnel,
  phone_number: texteOptionnel,
  verticale: texteOptionnel,
})

export const usagerPayload = z.object({
  id: z.number().int(),
  first_name: z.string(),
  last_name: z.string(),
  email: texteOptionnel,
  phone_number: texteOptionnel,
  phone_number_formatted: texteOptionnel,
  birth_date: dateExterneOptionnelle,
  address: texteOptionnel,
  city_code: texteOptionnel,
  post_code: texteOptionnel,
  city_name: texteOptionnel,
  address_details: texteOptionnel,
  affiliation_number: texteOptionnel,
  caisse_affiliation: texteOptionnel,
  birth_name: texteOptionnel,
  created_at: dateExterneOptionnelle,
  invitation_created_at: dateExterneOptionnelle,
  invitation_accepted_at: dateExterneOptionnelle,
  responsible_id: z
    .number()
    .int()
    .nullish()
    .transform((valeur) => valeur ?? null),
  notify_by_email: booleenOptionnel,
  notify_by_sms: booleenOptionnel,
})

const participationPayload = z.object({
  id: z.number().int(),
  status: statutPresencePayload,
  send_reminder_notification: booleenOptionnel,
  send_lifecycle_notifications: booleenOptionnel,
  user: usagerPayload,
})

const motifPayload = z.object({
  id: z.number().int(),
  name: z.string(),
  collectif: booleenOptionnel,
  organisation_id: z.number().int(),
  follow_up: booleenOptionnel,
  instruction_for_rdv: texteOptionnel,
  location_type: texteOptionnel,
  motif_category: z
    .object({ id: z.number().int() })
    .nullish()
    .transform((valeur) => valeur ?? null),
})

const lieuPayload = z.object({
  id: z.number().int(),
  name: z.string(),
  address: texteOptionnel,
  organisation_id: z.number().int(),
  phone_number: texteOptionnel,
  single_use: booleenOptionnel,
})

export const rdvPayload = z.object({
  id: z.number().int(),
  uuid: z.string(),
  address: texteOptionnel,
  starts_at: dateExterne,
  ends_at: dateExterne,
  duration_in_min: z.number().int(),
  status: statutPresencePayload,
  url_for_agents: z.string(),
  users_count: z
    .number()
    .int()
    .nullish()
    .transform((valeur) => valeur ?? 0),
  context: texteOptionnel,
  created_by_id: z
    .number()
    .int()
    .nullish()
    .transform((valeur) => valeur ?? null),
  cancelled_at: dateExterneOptionnelle,
  collectif: z.boolean(),
  name: texteOptionnel,
  max_participants_count: z
    .number()
    .int()
    .nullish()
    .transform((valeur) => valeur ?? null),
  organisation: organisationPayload,
  motif: motifPayload.nullish().transform((valeur) => valeur ?? null),
  lieu: lieuPayload.nullish().transform((valeur) => valeur ?? null),
  participations: z.array(participationPayload).default([]),
})

export const demandeRdvPayload = z.object({
  rdv_plan: z.object({
    id: z.number().int(),
    user_id: z.number().int(),
    url: z.string(),
    rdv: z
      .object({ id: z.number().int() })
      .nullish()
      .transform((valeur) => valeur ?? null),
  }),
})

export const statutRdvPayload = z.object({ status: statutPresencePayload })

export const jetonsPayload = z.object({
  access_token: z.string(),
  refresh_token: texteOptionnel,
  expires_in: z.number(),
  scope: texteOptionnel,
})

const pageSuivante = z
  .union([z.number().int(), z.string()])
  .nullish()
  .transform((valeur) => {
    const page = Number.parseInt(String(valeur), 10)
    return Number.isFinite(page) ? page : null
  })

const metaPayload = z
  .object({ next_page: pageSuivante })
  .nullish()
  .transform((valeur) => valeur ?? { next_page: null })

export const rdvsPagePayload = z.object({
  rdvs: z.array(rdvPayload).default([]),
  meta: metaPayload,
})

export const organisationsPagePayload = z.object({
  organisations: z.array(organisationPayload).default([]),
  meta: metaPayload,
})

export const usagersPagePayload = z.object({
  users: z.array(usagerPayload).default([]),
  meta: metaPayload,
})

const webhookPayload = z.object({
  id: z.number().int().positive(),
  target_url: z.string(),
  organisation_id: z.number().int().positive(),
  subscriptions: z.array(z.string()).default([]),
})

export const webhooksPagePayload = z.object({
  webhook_endpoints: z.array(webhookPayload).default([]),
  meta: metaPayload,
})

export const webhookUniquePayload = z.object({
  webhook_endpoint: webhookPayload,
})

export const usagerUniquePayload = z.object({
  user: usagerPayload.nullish().transform((valeur) => valeur ?? null),
})

export type AgentPayload = z.infer<typeof agentPayload>
export type OrganisationPayload = z.infer<typeof organisationPayload>
export type UsagerPayload = z.infer<typeof usagerPayload>
export type ParticipationPayload = z.infer<typeof participationPayload>
export type RdvPayload = z.infer<typeof rdvPayload>
export type DemandeRdvPayload = z.infer<typeof demandeRdvPayload>
export type JetonsPayload = z.infer<typeof jetonsPayload>
export type WebhookPayload = z.infer<typeof webhookPayload>
