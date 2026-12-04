import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import { ContactReferent } from '../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../domain/employeuse'
import { EmployeuseId } from '../../../domain/employeuse-id'
import type { SituationApresRupture } from '../../../domain/rupture/confirmation-attendue'
import { Jour } from '../../../domain/rupture/jour'
import {
  type ContratDeLaPersonne,
  etatDuContrat,
} from '../../../domain/rupture/rupture-sans-contrat'
import { UtilisateurId } from '../../../domain/utilisateur-id'
import { consulterLEmployeuseAConfirmer } from './consulter-l-employeuse-a-confirmer'

const utilisateurId = UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b')
const maintenant = new Date('2026-12-04T10:00:00.000Z')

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

const enCours = (debut: string): ContratDeLaPersonne => ({
  debut: new Date(debut),
  etat: etatDuContrat(null),
})

const rompu = (debut: string, rupture: string): ContratDeLaPersonne => ({
  debut: new Date(debut),
  etat: etatDuContrat(new Date(rupture)),
})

const situation = (
  modification: Partial<SituationApresRupture>,
): SituationApresRupture => ({
  employeuseConfirmeeLe: null,
  contrats: [rompu('2025-01-01', '2026-11-15')],
  employeuseActuelle: employeuse,
  ...modification,
})

const consulter = (
  lue: SituationApresRupture | null,
  instant: Date = maintenant,
) =>
  consulterLEmployeuseAConfirmer({
    lireLaSituationApresRupture: async () => lue,
  })({ utilisateurId, maintenant: instant })

describe('consulter l’employeuse à confirmer', () => {
  it('attend la confirmation de la structure rattachée après une rupture passée, sans contrat actif', async () => {
    expect(await consulter(situation({}))).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        employeuse: { _tag: 'Rattachee', employeuse },
        confirmationPrecedenteLe: null,
      }),
    )
  })

  it('attend une confirmation sans structure à présenter', async () => {
    expect(await consulter(situation({ employeuseActuelle: null }))).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        employeuse: { _tag: 'SansEmployeuse' },
        confirmationPrecedenteLe: null,
      }),
    )
  })

  it('termine la période au jour de Paris, même tard le soir en UTC', async () => {
    expect(
      await consulter(situation({}), new Date('2026-12-04T23:30:00.000Z')),
    ).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-05'),
        },
        employeuse: { _tag: 'Rattachee', employeuse },
        confirmationPrecedenteLe: null,
      }),
    )
  })

  it('attend encore une confirmation donnée la veille de la rupture, heure de Paris', async () => {
    const veille = new Date('2026-11-14T22:30:00.000Z')
    expect(
      await consulter(situation({ employeuseConfirmeeLe: veille })),
    ).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        employeuse: { _tag: 'Rattachee', employeuse },
        confirmationPrecedenteLe: veille,
      }),
    )
  })

  it('attend la confirmation de la dernière rupture passée, sans contrat actif', async () => {
    expect(
      await consulter(
        situation({
          contrats: [
            rompu('2023-01-01', '2024-06-30'),
            rompu('2025-01-01', '2026-11-15'),
          ],
        }),
      ),
    ).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        employeuse: { _tag: 'Rattachee', employeuse },
        confirmationPrecedenteLe: null,
      }),
    )
  })

  it('attend encore une confirmation quand le contrat suivant n’a pas commencé', async () => {
    expect(
      await consulter(
        situation({
          contrats: [rompu('2025-01-01', '2026-11-15'), enCours('2027-01-01')],
        }),
      ),
    ).toEqual(
      success({
        rupture: {
          rupture: new Date('2026-11-15'),
          du: Jour('2026-11-16'),
          au: Jour('2026-12-04'),
        },
        employeuse: { _tag: 'Rattachee', employeuse },
        confirmationPrecedenteLe: null,
      }),
    )
  })

  it.each<{ cas: string; lue: SituationApresRupture }>([
    {
      cas: 'la structure a été confirmée depuis la rupture',
      lue: situation({
        employeuseConfirmeeLe: new Date('2026-11-14T23:30:00.000Z'),
      }),
    },
    {
      cas: 'la rupture est à venir',
      lue: situation({ contrats: [rompu('2025-01-01', '2027-01-31')] }),
    },
    {
      cas: 'un nouveau contrat a commencé',
      lue: situation({
        contrats: [rompu('2025-01-01', '2026-11-15'), enCours('2026-11-20')],
      }),
    },
    {
      cas: 'un contrat sans date de début est en cours',
      lue: situation({
        contrats: [
          rompu('2025-01-01', '2026-11-15'),
          { debut: null, etat: etatDuContrat(null) },
        ],
      }),
    },
    {
      cas: 'aucun contrat n’a été rompu',
      lue: situation({ contrats: [enCours('2025-01-01')] }),
    },
  ])('n’attend aucune confirmation quand $cas', async ({ lue }) => {
    expect(await consulter(lue)).toEqual(
      failure({ _tag: 'AucuneConfirmationAttendue' }),
    )
  })

  it('échoue pour un utilisateur introuvable', async () => {
    expect(await consulter(null)).toEqual(
      failure({ _tag: 'UtilisateurIntrouvable' }),
    )
  })
})
