import { z } from 'zod'

const OCTETS_D_UNE_CLE_AES_128 = 16
const OCTETS_D_UNE_CLE_AES_192 = 24
const OCTETS_D_UNE_CLE_AES_256 = 32

const OCTETS_D_UNE_CLE_AES: readonly number[] = [
  OCTETS_D_UNE_CLE_AES_128,
  OCTETS_D_UNE_CLE_AES_192,
  OCTETS_D_UNE_CLE_AES_256,
]

const cleAesEnBase64 = z
  .base64()
  .refine((cle) =>
    OCTETS_D_UNE_CLE_AES.includes(Buffer.from(cle, 'base64').length),
  )

const schemaOutillage = z.object({
  CONTAINER_NAMESPACE_NAME: z.string().default(''),
  DATABASE_INSTANCE_ID: z.string().optional(),
  DATABASE_INSTANCE_NAME: z.string().default(''),
  DATABASE_URL: z.string().optional(),
  DATASPACE_BACKUP_DATABASE_NAME: z.string().optional(),
  DATASPACE_DATABASE_INSTANCE_ID: z.string().optional(),
  GITHUB_TOKEN: z.string().optional(),
  NEXT_DEPLOYMENT_ID: z.string().optional(),
  NEXT_SERVER_ACTIONS_ENCRYPTION_KEY: cleAesEnBase64.optional(),
  SCW_DEFAULT_REGION: z.string().default('fr-par'),
  SCW_PROJECT_ID: z.string().optional(),
  SCW_SECRET_KEY: z.string().optional(),
  SENTRY_CI_TOKEN: z.string().optional(),
  SENTRY_ENABLE_RELEASE: z
    .string()
    .optional()
    .transform((valeur) => valeur === 'true'),
  SENTRY_ORG: z.string().optional(),
  SENTRY_PROJECT: z.string().optional(),
  SENTRY_URL: z.url().default('https://sentry.io'),
  WEB_CONTAINER_IMAGE: z.string().optional(),
})

export type VariablesDeLOutillage = keyof z.input<typeof schemaOutillage>

export const environnementOutillage = (
  variables: Readonly<Record<string, string | undefined>> = process.env,
) => schemaOutillage.parse(variables)
