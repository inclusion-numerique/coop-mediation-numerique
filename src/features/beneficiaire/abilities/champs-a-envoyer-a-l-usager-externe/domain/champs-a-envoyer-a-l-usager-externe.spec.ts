import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampsPartages,
  FicheLiee,
} from '@/features/beneficiaire/domain/champs-partages'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { EchecTechnique, failure, success } from '@/libraries/result'
import { Telephone } from '@/libraries/telephone'
import { champsAEnvoyerALUsagerExterne } from './champs-a-envoyer-a-l-usager-externe'

const maintenant = new Date('2026-11-30T10:00:00.000Z')
const beneficiaireId = BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301')
const mediateurId = MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b')

const reference: ChampsPartages = {
  prenom: Prenom('Jean'),
  nom: Nom('Dupont'),
  telephone: Telephone('+33611111111'),
  email: Email('jean.dupont@example.com'),
  anneeNaissance: AnneeNaissance(maintenant)(1960),
  residence: null,
}

const fiche = (champs: Partial<ChampsPartages>): FicheLiee => ({
  id: beneficiaireId,
  mediateurId,
  champs: { ...reference, ...champs },
  modifieeLe: maintenant,
})

const envoyer = (champs: Partial<ChampsPartages>, estUnProche = false) =>
  champsAEnvoyerALUsagerExterne({
    lireLaFiche: async () => success(fiche(champs)),
  })({ beneficiaireId, mediateurId, reference, estUnProche, maintenant })

describe('champs à envoyer à l’usager externe', () => {
  it('n’envoie rien quand la fiche ne diffère pas de l’usager', async () => {
    expect(await envoyer({})).toEqual(success({}))
  })

  it('envoie ce que la fiche porte de différent', async () => {
    expect(
      await envoyer({
        telephone: Telephone('+33622222222'),
        nom: Nom('Durand'),
      }),
    ).toEqual(
      success({ nom: Nom('Durand'), telephone: Telephone('+33622222222') }),
    )
  })

  it('n’envoie pas un prénom qui ne diffère que par la casse ou les accents', async () => {
    expect(await envoyer({ prenom: Prenom('JÉAN') })).toEqual(success({}))
  })

  it('envoie un prénom et un e-mail différents', async () => {
    expect(
      await envoyer({
        prenom: Prenom('Jeanne'),
        email: Email('jeanne@example.com'),
      }),
    ).toEqual(
      success({
        prenom: Prenom('Jeanne'),
        email: Email('jeanne@example.com'),
      }),
    )
  })

  it('n’envoie pas un nom altéré de la fiche', async () => {
    expect(await envoyer({ nom: Nom('Durand (1952)') })).toEqual(success({}))
  })

  it('n’envoie rien d’une fiche d’usager supprimé', async () => {
    expect(
      await envoyer({
        prenom: Prenom('Usager supprimé'),
        nom: Nom('Usager supprimé'),
        telephone: Telephone('+33622222222'),
      }),
    ).toEqual(success({}))
  })

  it('n’envoie pas un champ que la fiche a vidé', async () => {
    expect(await envoyer({ telephone: null })).toEqual(success({}))
  })

  it('n’envoie jamais l’année de naissance, que La Coop connaît sans le jour', async () => {
    expect(
      await envoyer({ anneeNaissance: AnneeNaissance(maintenant)(1990) }),
    ).toEqual(success({}))
  })

  it('n’envoie ni le téléphone ni l’e-mail d’un proche', async () => {
    expect(
      await envoyer(
        {
          telephone: Telephone('+33622222222'),
          email: Email('autre@example.com'),
        },
        true,
      ),
    ).toEqual(success({}))
  })

  it('envoie une résidence différente avec sa commune', async () => {
    const residence = {
      adresse: Adresse('3 rue des Lilas'),
      commune: CommuneResidence({
        commune: 'Nantes',
        codePostal: '44000',
        codeInsee: '44109',
      }),
    }

    expect(await envoyer({ residence })).toEqual(success({ residence }))
  })

  it('n’envoie rien pour une fiche introuvable', async () => {
    expect(
      await champsAEnvoyerALUsagerExterne({
        lireLaFiche: async () => success(null),
      })({
        beneficiaireId,
        mediateurId,
        reference,
        estUnProche: false,
        maintenant,
      }),
    ).toEqual(success({}))
  })

  it('rend l’échec de la lecture de la fiche', async () => {
    expect(
      await champsAEnvoyerALUsagerExterne({
        lireLaFiche: async () => failure(EchecTechnique('panne')),
      })({
        beneficiaireId,
        mediateurId,
        reference,
        estUnProche: false,
        maintenant,
      }),
    ).toEqual(failure(EchecTechnique('panne')))
  })
})
