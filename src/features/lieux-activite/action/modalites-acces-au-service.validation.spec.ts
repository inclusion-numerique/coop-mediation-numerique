import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { ModalitesAccesAuServiceShape } from './modalites-acces-au-service.validation'

const ModalitesAccesAuService = z.object(ModalitesAccesAuServiceShape)

const modalites = (champs: Record<string, unknown>) =>
  ModalitesAccesAuService.safeParse({
    modalitesAcces: {
      surPlace: true,
      parTelephone: false,
      numeroTelephone: null,
      parMail: false,
      adresseMail: null,
      ...champs,
    },
    fraisACharge: [],
  })

describe('les modalités d’accès saisies à la création', () => {
  it('n’exigent rien quand aucun moyen de contact n’est coché', () => {
    expect(modalites({}).success).toBe(true)
  })

  it('acceptent des modalités absentes', () => {
    expect(ModalitesAccesAuService.safeParse({}).success).toBe(true)
  })

  it('acceptent les moyens cochés avec leurs coordonnées', () => {
    expect(
      modalites({
        parTelephone: true,
        numeroTelephone: '01 02 03 04 05',
        parMail: true,
        adresseMail: 'contact@example.fr',
      }).success,
    ).toBe(true)
  })

  it('exigent l’adresse puis le numéro des moyens cochés sans coordonnées', () => {
    expect(
      modalites({ parTelephone: true, parMail: true }).error?.issues,
    ).toMatchObject([
      {
        code: 'custom',
        path: ['modalitesAcces', 'adresseMail'],
        message: "L'adresse email est obligatoire.",
      },
      {
        code: 'custom',
        path: ['modalitesAcces', 'numeroTelephone'],
        message: 'Le numéro de téléphone est obligatoire.',
      },
    ])
  })
})
