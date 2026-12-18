import { PrismaPg } from '@prisma/adapter-pg'
import { environnementServeur } from '@/configuration/environnement/serveur'
import { createEnumArrayTypeParser } from '@/configuration/prisma/enum-array-type-parser'
import { timestampExtension } from '@/configuration/prisma/timestamp-extension'
import { PrismaClient } from '@/generated/prisma/client'

const debugLog = environnementServeur().PRISMA_ENABLE_LOGGING

const createPrismaClient = () =>
  new PrismaClient({
    adapter: new PrismaPg(
      { connectionString: environnementServeur().DATABASE_URL },
      { userDefinedTypeParser: createEnumArrayTypeParser() },
    ),
    ...(debugLog
      ? {
          log: [
            {
              emit: 'stdout',
              level: 'query',
            },
            {
              emit: 'stdout',
              level: 'error',
            },
            {
              emit: 'stdout',
              level: 'info',
            },
            {
              emit: 'stdout',
              level: 'warn',
            },
          ],
        }
      : {}),
  }).$extends(timestampExtension)

declare global {
  var clientPrismaPartage: ReturnType<typeof createPrismaClient> | undefined
}

export const prismaClient =
  globalThis.clientPrismaPartage ?? createPrismaClient()

type ClientPrisma = typeof prismaClient

export type TransactionPrisma = Parameters<
  Parameters<ClientPrisma['$transaction']>[0]
>[0]

if (environnementServeur().NODE_ENV !== 'production') {
  globalThis.clientPrismaPartage = prismaClient
}
