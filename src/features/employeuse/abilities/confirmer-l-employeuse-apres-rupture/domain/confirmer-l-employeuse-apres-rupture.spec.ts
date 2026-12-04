import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import { ContactReferent } from '../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../domain/employeuse'
import { EmployeuseId } from '../../../domain/employeuse-id'
import type { SituationApresRupture } from '../../../domain/rupture/confirmation-attendue'
import { Jour } from '../../../domain/rupture/jour'
import { etatDuContrat } from '../../../domain/rupture/rupture-sans-contrat'
import { UtilisateurId } from '../../../domain/utilisateur-id'
import { confirmerLEmployeuseApresRupture } from './confirmer-l-employeuse-apres-rupture'
import type { ConfirmerLEmployeuseApresRupturePorts } from './ports'

const utilisateurId = UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b')
const maintenant = new Date('2026-12-04T10:00:00.000Z')
const confirmationPrecedenteLe = new Date('2026-08-01T10:00:00.000Z')

const employeuse: Employeuse = {
  id: EmployeuseId(7),
  denomination: DenominationEmployeuse('Croix Rouge'),
  denominationSirene: null,
  siret: null,
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
}

const enAttente: SituationApresRupture = {
  employeuseConfirmeeLe: confirmationPrecedenteLe,
  contrats: [
    {
      debut: new Date('2025-01-01'),
      etat: etatDuContrat(new Date('2026-11-15')),
    },
  ],
  employeuseActuelle: employeuse,
}

const ports = (
  modification: Partial<ConfirmerLEmployeuseApresRupturePorts> = {},
): ConfirmerLEmployeuseApresRupturePorts => ({
  lireLaSituationApresRupture: async () => enAttente,
  reattribuerLesActivites: async () => ({ reattribuees: 3 }),
  enregistrer: async () => ({ enregistre: true }),
  ...modification,
})

const confirmer = (
  modification: Partial<ConfirmerLEmployeuseApresRupturePorts> = {},
  employeuseId: EmployeuseId = EmployeuseId(7),
) =>
  confirmerLEmployeuseApresRupture(ports(modification))({
    utilisateurId,
    employeuseId,
    maintenant,
  })

describe('confirmer l’employeuse après une rupture', () => {
  it('réattribue les activités du lendemain de la rupture au jour de la confirmation, puis enregistre la confirmation', async () => {
    expect(await confirmer()).toEqual(
      success({
        utilisateurId,
        employeuseId: EmployeuseId(7),
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        confirmationPrecedenteLe,
        confirmeeLe: maintenant,
        activitesReattribuees: 3,
      }),
    )
  })

  it('refuse une structure qui a changé depuis l’affichage', async () => {
    expect(await confirmer({}, EmployeuseId(8))).toEqual(
      failure({
        _tag: 'EmployeuseChangee',
        attendue: EmployeuseId(8),
        actuelle: EmployeuseId(7),
      }),
    )
  })

  it('refuse sans structure rattachée', async () => {
    expect(
      await confirmer({
        lireLaSituationApresRupture: async () => ({
          ...enAttente,
          employeuseActuelle: null,
        }),
      }),
    ).toEqual(failure({ _tag: 'SansEmployeuseAConfirmer' }))
  })

  it('refuse quand aucune confirmation n’est attendue', async () => {
    expect(
      await confirmer({
        lireLaSituationApresRupture: async () => ({
          ...enAttente,
          employeuseConfirmeeLe: new Date('2026-11-20T10:00:00.000Z'),
        }),
      }),
    ).toEqual(failure({ _tag: 'AucuneConfirmationAttendue' }))
  })

  it('refuse une seconde réponse enregistrée entre-temps', async () => {
    expect(
      await confirmer({ enregistrer: async () => ({ enregistre: false }) }),
    ).toEqual(failure({ _tag: 'AucuneConfirmationAttendue' }))
  })

  it('échoue pour un utilisateur introuvable', async () => {
    expect(
      await confirmer({ lireLaSituationApresRupture: async () => null }),
    ).toEqual(failure({ _tag: 'UtilisateurIntrouvable' }))
  })
})
