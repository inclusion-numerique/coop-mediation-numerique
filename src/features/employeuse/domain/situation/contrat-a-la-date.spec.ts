import { describe, expect, it } from 'vitest'
import type { ContratLu } from '../consultation/emploi-lu'
import { ContactReferent } from '../contact-referent'
import { DenominationEmployeuse } from '../denomination-employeuse'
import type { Employeuse } from '../employeuse'
import { EmployeuseId } from '../employeuse-id'
import { type ContratALaDate, contratALaDate } from './contrat-a-la-date'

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

const ancienne = employeuse(1)
const nouvelle = employeuse(2)

const jour = (date: string) => new Date(date)

const contrat = (
  employeuse: Employeuse,
  debut: Date | null,
  rupture: Date | null,
  fin: Date | null = null,
): ContratLu => ({ employeuse, debut, fin, rupture })

describe('le contrat à une date', () => {
  it('est sans contrat quand la personne n’en a aucun', () => {
    expect(contratALaDate([], jour('2026-06-01'))).toEqual({
      _tag: 'SansContrat',
    })
  })

  it.each<{ cas: string; date: string; attendu: ContratALaDate['_tag'] }>([
    { cas: 'le jour du début', date: '2025-01-01', attendu: 'SousContrat' },
    {
      cas: 'le jour de la rupture',
      date: '2025-06-30',
      attendu: 'SousContrat',
    },
    { cas: 'la veille du début', date: '2024-12-31', attendu: 'SansContrat' },
    {
      cas: 'le lendemain de la rupture',
      date: '2025-07-01',
      attendu: 'SansContrat',
    },
  ])('couvre ses bornes : $cas', ({ date, attendu }) => {
    expect(
      contratALaDate(
        [contrat(ancienne, jour('2025-01-01'), jour('2025-06-30'))],
        jour(date),
      )._tag,
    ).toBe(attendu)
  })

  it('reste ouvert tant qu’aucune rupture n’est notifiée, même après sa date de fin', () => {
    expect(
      contratALaDate(
        [contrat(ancienne, jour('2025-01-01'), null, jour('2025-12-31'))],
        jour('2026-06-01'),
      ),
    ).toEqual({ _tag: 'SousContrat', employeuse: ancienne })
  })

  it('se termine à la rupture, même avant sa date de fin', () => {
    expect(
      contratALaDate(
        [
          contrat(
            ancienne,
            jour('2025-01-01'),
            jour('2025-03-31'),
            jour('2025-12-31'),
          ),
        ],
        jour('2025-06-01'),
      ),
    ).toEqual({ _tag: 'SansContrat' })
  })

  it('ne couvre aucun jour sans date de début', () => {
    expect(
      contratALaDate([contrat(ancienne, null, null)], jour('2026-06-01')),
    ).toEqual({ _tag: 'SansContrat' })
  })

  it('retient le plus récemment commencé quand plusieurs couvrent la date', () => {
    expect(
      contratALaDate(
        [
          contrat(ancienne, jour('2024-01-01'), null),
          contrat(nouvelle, jour('2025-01-01'), null),
        ],
        jour('2026-06-01'),
      ),
    ).toEqual({ _tag: 'SousContrat', employeuse: nouvelle })
  })

  it('ne couvre plus les jours entre une rupture et le contrat suivant', () => {
    expect(
      contratALaDate(
        [
          contrat(ancienne, jour('2024-01-01'), jour('2025-06-30')),
          contrat(nouvelle, jour('2025-09-01'), null),
        ],
        jour('2025-07-15'),
      ),
    ).toEqual({ _tag: 'SansContrat' })
  })

  it('couvre à nouveau dès le début du contrat suivant', () => {
    expect(
      contratALaDate(
        [
          contrat(ancienne, jour('2024-01-01'), jour('2025-06-30')),
          contrat(nouvelle, jour('2025-09-01'), null),
        ],
        jour('2025-09-01'),
      ),
    ).toEqual({ _tag: 'SousContrat', employeuse: nouvelle })
  })
})
