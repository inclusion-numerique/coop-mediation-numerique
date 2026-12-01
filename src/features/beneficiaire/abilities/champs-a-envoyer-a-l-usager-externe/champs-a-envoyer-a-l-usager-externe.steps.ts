import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import {
  seedBeneficiaire,
  testMediateurId,
} from '@/features/beneficiaire/beneficiaire.cucumber'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { champsPartages } from '@/features/beneficiaire/implementations/rdv-service-public/champs-partages.transfer'
import { champsAEnvoyerALUsagerExterne } from './domain/champs-a-envoyer-a-l-usager-externe'
import { lireLaFiche } from './implementations/prisma/fiche.query'
import {
  type ChampsAEnvoyerBruts,
  champsAEnvoyerBruts,
} from './implementations/rdv-service-public/champs-a-envoyer.transfer'

const AUTRE_MEDIATEUR = 'a1b2c3d4-0000-4000-8000-000000000002'

const contexte: {
  ficheId: string | undefined
  aEnvoyer: ChampsAEnvoyerBruts | undefined
} = { ficheId: undefined, aEnvoyer: undefined }

const chercher = async (mediateurId: string, telephone: string) => {
  assert.ok(contexte.ficheId, 'Aucune fiche à envoyer')
  const maintenant = new Date('2026-11-30T10:00:00.000Z')
  const resultat = await champsAEnvoyerALUsagerExterne({ lireLaFiche })({
    beneficiaireId: BeneficiaireId(contexte.ficheId),
    mediateurId: MediateurId(mediateurId),
    reference: champsPartages(maintenant)({
      prenom: 'Jean',
      nom: 'Dupont',
      telephone,
      email: null,
      anneeNaissance: null,
      adresse: null,
      commune: null,
    }),
    estUnProche: false,
    maintenant,
  })
  assert.ok(resultat.success, 'La lecture de la fiche a échoué')
  contexte.aEnvoyer = champsAEnvoyerBruts(resultat.data)
}

Given(
  'une fiche à envoyer au téléphone {string}',
  async (telephone: string) => {
    contexte.ficheId = await seedBeneficiaire({
      prenom: 'Jean',
      nom: 'Dupont',
      telephone,
    })
  },
)

Given('une fiche à envoyer au prénom {string}', async (prenom: string) => {
  contexte.ficheId = await seedBeneficiaire({
    prenom,
    nom: 'Dupont',
    telephone: '+33611111111',
  })
})

When(
  'je cherche ce qu’il faut envoyer à l’usager au téléphone {string}',
  async (telephone: string) => {
    await chercher(testMediateurId, telephone)
  },
)

When(
  'un autre médiateur cherche ce qu’il faut envoyer à l’usager au téléphone {string}',
  async (telephone: string) => {
    await chercher(AUTRE_MEDIATEUR, telephone)
  },
)

Then('il faut envoyer le téléphone {string}', (telephone: string) => {
  assert.deepStrictEqual(contexte.aEnvoyer, { telephone })
})

Then('il n’y a rien à envoyer', () => {
  assert.deepStrictEqual(contexte.aEnvoyer, {})
})
