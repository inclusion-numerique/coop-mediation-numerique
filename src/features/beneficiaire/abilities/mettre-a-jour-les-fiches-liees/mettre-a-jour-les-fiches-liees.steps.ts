import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { seedBeneficiaire } from '@/features/beneficiaire/beneficiaire.cucumber'
import { mettreAJourLaFicheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.mutation'
import type { ChampsBruts } from '@/features/beneficiaire/implementations/rdv-service-public/champs-partages.transfer'
import { success } from '@/libraries/result'
import { mettreAJourLesFichesLiees } from './domain/mettre-a-jour-les-fiches-liees'
import { lireLesFichesLiees } from './implementations/prisma/fiches-liees.query'
import { usagerModifie } from './implementations/rdv-service-public/usager-modifie.transfer'

const RDV_USER_ID = 990_401

const contexte: { ficheId: string | undefined } = { ficheId: undefined }

const mettreAJour = mettreAJourLesFichesLiees({
  lireLesFichesLiees,
  mettreAJourLaFiche: mettreAJourLaFicheLiee,
  communeDeLAdresse: async () => success(null),
})

const champs = (surcharge: Partial<ChampsBruts>): ChampsBruts => ({
  prenom: 'Jean',
  nom: 'Dupont',
  telephone: null,
  email: null,
  anneeNaissance: null,
  adresse: null,
  commune: null,
  ...surcharge,
})

const changer = async ({
  reference,
  recu,
  estUnProche,
  modifieLe,
}: {
  reference: ChampsBruts
  recu: ChampsBruts
  estUnProche: boolean
  modifieLe: Date | null
}) => {
  const maintenant = new Date('2026-11-30T10:00:00.000Z')
  const resultat = await mettreAJour({
    usager: usagerModifie(
      { rdvUserId: RDV_USER_ID, estUnProche, reference, recu, modifieLe },
      maintenant,
    ),
    maintenant,
  })
  assert.ok(resultat.success, 'La mise à jour des fiches liées a échoué')
}

const ficheLiee = async () => {
  assert.ok(contexte.ficheId, 'Aucune fiche liée')
  return prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: contexte.ficheId },
    select: { telephone: true, adresse: true, commune: true },
  })
}

Given(
  'une fiche liée à l’usager au téléphone {string}, modifiée le {string}',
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

When(
  /^RDV Service Public change le téléphone (de l’usager|du proche) de "([^"]+)" à "([^"]+)" le "([^"]+)"$/,
  async (qui: string, avant: string, apres: string, le: string) => {
    await changer({
      reference: champs({ telephone: avant }),
      recu: champs({ telephone: apres }),
      estUnProche: qui === 'du proche',
      modifieLe: new Date(le),
    })
  },
)

When(
  'RDV Service Public donne à l’usager l’adresse {string} à {string}, code postal {string}, code INSEE {string}',
  async (
    adresse: string,
    commune: string,
    codePostal: string,
    codeInsee: string,
  ) => {
    await changer({
      reference: champs({}),
      recu: champs({
        adresse,
        commune: { codeInsee, codePostal, nom: commune },
      }),
      estUnProche: false,
      modifieLe: new Date('2026-11-30T09:00:00.000Z'),
    })
  },
)

Then('la fiche liée a le téléphone {string}', async (telephone: string) => {
  assert.strictEqual((await ficheLiee()).telephone, telephone)
})

Then(
  'la fiche liée habite {string} à {string}',
  async (adresse: string, commune: string) => {
    const fiche = await ficheLiee()
    assert.deepStrictEqual(
      { adresse: fiche.adresse, commune: fiche.commune },
      { adresse, commune },
    )
  },
)

After(async () => {
  await prismaClient.beneficiaire.updateMany({
    where: { rdvUserId: RDV_USER_ID },
    data: { rdvUserId: null },
  })
  await prismaClient.rdvUser.deleteMany({ where: { id: RDV_USER_ID } })
  contexte.ficheId = undefined
})
