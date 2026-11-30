import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { seedBeneficiaire } from '@/features/beneficiaire/beneficiaire.cucumber'
import { mettreAJourLaFicheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.mutation'
import type { ChampsBruts } from '@/features/beneficiaire/implementations/rdv-service-public/champs-partages.transfer'
import { success } from '@/libraries/result'
import { alignerLesFichesLiees } from './domain/aligner-les-fiches-liees'
import { lireUnePageDeFichesLiees } from './implementations/prisma/fiches-a-aligner.query'
import {
  type UsagerExterneLu,
  usagerPourAlignement,
} from './implementations/rdv-service-public/usager-pour-alignement.transfer'

const RDV_USER_ID = 990_402

const contexte: {
  ficheId: string | undefined
  usagerLu: UsagerExterneLu | undefined
} = { ficheId: undefined, usagerLu: undefined }

const champs = (telephone: string): ChampsBruts => ({
  prenom: 'Jean',
  nom: 'Dupont',
  telephone,
  email: null,
  anneeNaissance: null,
  adresse: null,
  commune: null,
  codePostal: null,
  codeInsee: null,
})

const aligner = async (simuler: boolean) => {
  const maintenant = new Date('2026-11-30T10:00:00.000Z')
  const resultat = await alignerLesFichesLiees({
    lireUnePageDeFiches: lireUnePageDeFichesLiees,
    lireLesUsagers: async () =>
      success(
        contexte.usagerLu === undefined
          ? []
          : [usagerPourAlignement(maintenant)(contexte.usagerLu)],
      ),
    mettreAJourLaFiche: mettreAJourLaFicheLiee,
    communeDeLAdresse: async () => success(null),
  })({ simuler, taille: 500, maintenant })
  assert.ok(resultat.success, 'L’alignement a échoué')
}

Given(
  'une fiche à aligner au téléphone {string}, modifiée le {string}',
  async (telephone: string, modifieeLe: string) => {
    await prismaClient.rdvUser.create({
      data: {
        id: RDV_USER_ID,
        firstName: 'Jean',
        lastName: 'Dupont',
        notifyByEmail: false,
        notifyBySms: false,
      },
    })
    contexte.ficheId = await seedBeneficiaire({
      prenom: 'Jean',
      nom: 'Dupont',
      telephone,
      rdvUserId: RDV_USER_ID,
      modification: new Date(modifieeLe),
    })
  },
)

Given(
  'un usager lu le {string} au téléphone {string}',
  (luLe: string, telephone: string) => {
    contexte.usagerLu = {
      rdvUserId: RDV_USER_ID,
      champs: champs(telephone),
      estUnProche: false,
      luLe: new Date(luLe),
    }
  },
)

When('j’aligne les fiches liées', async () => {
  await aligner(false)
})

When('je simule l’alignement des fiches liées', async () => {
  await aligner(true)
})

Then('la fiche alignée a le téléphone {string}', async (telephone: string) => {
  assert.ok(contexte.ficheId, 'Aucune fiche à aligner')
  const fiche = await prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: contexte.ficheId },
    select: { telephone: true },
  })
  assert.strictEqual(fiche.telephone, telephone)
})

After(async () => {
  await prismaClient.beneficiaire.updateMany({
    where: { rdvUserId: RDV_USER_ID },
    data: { rdvUserId: null },
  })
  await prismaClient.rdvUser.deleteMany({ where: { id: RDV_USER_ID } })
  contexte.ficheId = undefined
  contexte.usagerLu = undefined
})
