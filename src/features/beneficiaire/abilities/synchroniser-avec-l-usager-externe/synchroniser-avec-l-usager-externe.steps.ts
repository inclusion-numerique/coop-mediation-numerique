import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { seedBeneficiaire } from '@/features/beneficiaire/beneficiaire.cucumber'
import { success } from '@/libraries/result'
import { alignerLesFiches } from './domain/aligner-les-fiches'
import { mettreAJourDepuisLUsagerExterne } from './domain/mettre-a-jour-depuis-l-usager-externe'
import { lireUnePageDeFichesLiees } from './implementations/prisma/fiches-a-aligner.query'
import { lireLesFichesLiees } from './implementations/prisma/fiches-liees.query'
import { mettreAJourLaFiche } from './implementations/prisma/mettre-a-jour-la-fiche.mutation'
import type { ChampsBruts } from './implementations/rdv-service-public/champs-partages.transfer'
import { usagerModifie } from './implementations/rdv-service-public/usager-modifie.transfer'
import {
  type UsagerExterneLu,
  usagerPourAlignement,
} from './implementations/rdv-service-public/usager-pour-alignement.transfer'

const RDV_USER_ID = 990_401

const contexte: {
  ficheId: string | undefined
  usagerLu: UsagerExterneLu | undefined
} = { ficheId: undefined, usagerLu: undefined }

const mettreAJour = mettreAJourDepuisLUsagerExterne({
  lireLesFichesLiees,
  mettreAJourLaFiche,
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
  codePostal: null,
  codeInsee: null,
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
      recu: champs({ adresse, commune, codePostal, codeInsee }),
      estUnProche: false,
      modifieLe: new Date('2026-11-30T09:00:00.000Z'),
    })
  },
)

Given(
  'un usager lu le {string} au téléphone {string}',
  (luLe: string, telephone: string) => {
    contexte.usagerLu = {
      rdvUserId: RDV_USER_ID,
      champs: champs({ telephone }),
      estUnProche: false,
      luLe: new Date(luLe),
    }
  },
)

const aligner = async (simuler: boolean) => {
  const maintenant = new Date('2026-11-30T10:00:00.000Z')
  const resultat = await alignerLesFiches({
    lireUnePageDeFiches: lireUnePageDeFichesLiees,
    lireLesUsagers: async () =>
      success(
        contexte.usagerLu === undefined
          ? []
          : [usagerPourAlignement(maintenant)(contexte.usagerLu)],
      ),
    mettreAJourLaFiche,
    communeDeLAdresse: async () => success(null),
  })({ simuler, taille: 500, maintenant })
  assert.ok(resultat.success, 'L’alignement a échoué')
}

When('j’aligne les fiches liées', async () => {
  await aligner(false)
})

When('je simule l’alignement des fiches liées', async () => {
  await aligner(true)
})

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
  contexte.usagerLu = undefined
})
