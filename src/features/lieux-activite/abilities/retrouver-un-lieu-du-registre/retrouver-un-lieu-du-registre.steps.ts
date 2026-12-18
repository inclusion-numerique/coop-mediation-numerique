import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { retrouverUnLieuDuRegistre } from '@/features/lieux-activite/abilities/retrouver-un-lieu-du-registre/implementations/prisma/retrouver-un-lieu-du-registre.query'
import { IdentifiantAuRegistre } from '@/features/lieux-activite/domain/identifiants/identifiant-au-registre'
import {
  ADRESSE_A_LA_ROCHELLE,
  adresseDecideeParMIN,
  ficheSemee,
} from '@/features/lieux-activite/lieux-activite.cucumber'
import { CodeInsee, codeDepartementDuCodeInsee } from '@/libraries/insee'

type Contexte = {
  detache?: number
  retrouve?: Awaited<ReturnType<typeof retrouverUnLieuDuRegistre>>
}

const contexte: Contexte = {}

const identifiantAuRegistre = async (): Promise<number> => {
  if (contexte.detache !== undefined) {
    return contexte.detache
  }

  const { id } = await prismaClient.lieuInclusionRegistreMain.findUniqueOrThrow(
    {
      where: { structureCoopId: ficheSemee().lieuId },
      select: { id: true },
    },
  )

  return id
}

Given('MIN a déplacé ce lieu au registre, à La Rochelle', async () => {
  await adresseDecideeParMIN({
    lieuId: ficheSemee().lieuId,
    adresse: ADRESSE_A_LA_ROCHELLE,
  })
})

Given('ce lieu est retiré du registre', async () => {
  await prismaClient.lieuInclusionRegistreMain.update({
    where: { structureCoopId: ficheSemee().lieuId },
    data: { deletedAt: new Date() },
    select: { id: true },
  })
})

Given('le registre ne relie plus ce lieu à la Coop', async () => {
  contexte.detache = await identifiantAuRegistre()

  await prismaClient.lieuInclusionRegistreMain.update({
    where: { id: contexte.detache },
    data: { structureCoopId: null },
    select: { id: true },
  })
})

When('on cherche ce lieu par son identifiant au registre', async () => {
  contexte.retrouve = await retrouverUnLieuDuRegistre(
    IdentifiantAuRegistre(await identifiantAuRegistre()),
  )
})

Then(
  /^ce lieu est retrouvé dans le département (\d+)$/,
  (departement: number) => {
    assert.strictEqual(contexte.retrouve?.id, ficheSemee().lieuId)
    assert.strictEqual(
      codeDepartementDuCodeInsee(CodeInsee(contexte.retrouve.codeInsee ?? '')),
      String(departement),
    )
  },
)

Then("aucun lieu de la Coop n'est retrouvé", () => {
  assert.strictEqual(contexte.retrouve, null)
})

After(async () => {
  const { detache } = contexte
  delete contexte.detache
  delete contexte.retrouve
  if (detache === undefined) {
    return
  }

  await prismaClient.lieuInclusionRegistreMain.deleteMany({
    where: { id: detache },
  })
})
