import { describe, expect, it } from 'vitest'
import { success } from '@/libraries/result'
import { SourceAffectation } from '../../../domain/affectation/source-affectation'
import type { ContratLu } from '../../../domain/consultation/emploi-lu'
import type { AffectationActuelle } from '../../../domain/consultation/employeuse-actuelle'
import { ContactReferent } from '../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../domain/employeuse'
import { EmployeuseId } from '../../../domain/employeuse-id'
import { UtilisateurId } from '../../../domain/utilisateur-id'
import { consulterLaSituationAUneDate } from './consulter-la-situation-a-une-date'

const employeuse = (id: number): Employeuse => ({
  id: EmployeuseId(id),
  denomination: DenominationEmployeuse(`Structure ${id}`),
  denominationSirene: DenominationEmployeuse(`Structure ${id}`),
  siret: null,
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
})

const actuelle = employeuse(1)
const duContrat = employeuse(10)

const affectationActuelle: AffectationActuelle = {
  employeuse: actuelle,
  source: SourceAffectation('coop'),
}

const contrat2025: ContratLu = {
  employeuse: duContrat,
  debut: new Date('2025-01-01'),
  fin: null,
  rupture: new Date('2025-12-31'),
}

const utilisateurId = UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b')

const consulter = (
  affectationActuelle: AffectationActuelle | null,
  contrats: readonly ContratLu[],
  date: string,
) =>
  consulterLaSituationAUneDate({
    lireLEmploiActuel: async () => ({ affectationActuelle, contrats }),
  })({ utilisateurId, date: new Date(date) })

describe('consulter la situation à une date', () => {
  it('est conseiller numérique chez l’employeuse du contrat qui couvre la date', async () => {
    expect(
      await consulter(affectationActuelle, [contrat2025], '2025-06-01'),
    ).toEqual(success({ conseillerNumerique: true, employeuse: duContrat }))
  })

  it('n’est pas conseiller numérique et retombe sur l’employeuse courante hors contrat', async () => {
    expect(
      await consulter(affectationActuelle, [contrat2025], '2026-06-01'),
    ).toEqual(success({ conseillerNumerique: false, employeuse: actuelle }))
  })

  it('n’a pas d’employeuse sans affectation ni contrat', async () => {
    expect(await consulter(null, [], '2026-06-01')).toEqual(
      success({ conseillerNumerique: false, employeuse: null }),
    )
  })

  it('n’a ni employeuse ni statut pour un utilisateur sans personne connue', async () => {
    expect(
      await consulterLaSituationAUneDate({
        lireLEmploiActuel: async () => null,
      })({ utilisateurId, date: new Date('2026-06-01') }),
    ).toEqual(success({ conseillerNumerique: false, employeuse: null }))
  })
})
