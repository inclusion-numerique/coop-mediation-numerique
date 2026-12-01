import { prismaClient } from '@/configuration/prisma'
import { essaimer } from '../../../../implementations/prisma/essaimage.mutation'
import type { AppliquerLEssaimage } from '../../domain/ports'

export const appliquerLEssaimage: AppliquerLEssaimage = async (essaimage) =>
  prismaClient.$transaction((transaction) => essaimer(transaction, essaimage))
