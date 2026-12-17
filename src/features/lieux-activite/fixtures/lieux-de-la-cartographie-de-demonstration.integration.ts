import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { NombreDeLieux } from '@/features/lieux-activite/domain/nombres'
import { success } from '@/libraries/result'
import { TermeDeRecherche } from '../abilities/rechercher-des-lieux-a-ajouter/domain/terme-de-recherche'
import { chercherDansLaCartographie } from '../abilities/rechercher-des-lieux-a-ajouter/implementations/entrepot/lieux-de-la-cartographie.query'
import {
  lieuxDeLaCartographieDeDemonstration,
  semerLesLieuxDeLaCartographieDeDemonstration,
} from './lieux-de-la-cartographie-de-demonstration'

const codesBan = lieuxDeLaCartographieDeDemonstration.map(
  ({ codeBan }) => codeBan,
)

describe('lieux de la cartographie de démonstration', () => {
  beforeAll(async () => {
    await semerLesLieuxDeLaCartographieDeDemonstration(prismaClient)
    await semerLesLieuxDeLaCartographieDeDemonstration(prismaClient)
  })

  afterAll(async () => {
    await prismaClient.lieuInclusionRegistreMain.deleteMany({
      where: { adresse: { codeBan: { in: codesBan } } },
    })
    await prismaClient.adresseMain.deleteMany({
      where: { codeBan: { in: codesBan } },
    })
  })

  it('se trouvent tous, une seule fois, par la recherche dans la cartographie', async () => {
    await expect(
      chercherDansLaCartographie(
        TermeDeRecherche('cartographie de démonstration'),
        NombreDeLieux(10),
      ),
    ).resolves.toMatchObject(
      success({
        nombre: NombreDeLieux(lieuxDeLaCartographieDeDemonstration.length),
      }),
    )
  })
})
