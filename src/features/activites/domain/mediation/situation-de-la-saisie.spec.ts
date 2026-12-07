import { describe, expect, it } from 'vitest'
import { failure, type Result, success } from '@/libraries/result'
import { Commune } from '../commune'
import { DateDActivite } from '../date-d-activite'
import { EmployeuseInconnue } from '../errors'
import { ActiviteId } from '../identifiants/activite-id'
import { EmployeuseId } from '../identifiants/employeuse-id'
import { IdentifiantCraV1 } from '../identifiants/identifiant-cra-v1'
import type { SituationDeLaSaisiePorts, SituationDuJour } from '../ports'
import type { EnregistrementDeMediation } from './enregistrement-de-mediation'
import { situationDeLaSaisie, situationFigee } from './situation-de-la-saisie'
import type { SituationFigee } from './situation-figee'

const id = ActiviteId('a0000000-0000-4000-8000-000000000001')
const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })
const paris = Commune({ nom: 'Paris', codePostal: '75001', codeInsee: '75101' })
const date = DateDActivite('2026-11-05')
const autreDate = DateDActivite('2026-10-01')

const ports: SituationDeLaSaisiePorts = {
  situationDeLaDate: async () => ({
    employeuse: { id: EmployeuseId(2), commune: paris },
    conseillerNumerique: false,
  }),
  communeDeLEmployeuse: async () => lyon,
}

const sansEmployeuse: SituationDeLaSaisiePorts = {
  ...ports,
  situationDeLaDate: async () => ({
    employeuse: null,
    conseillerNumerique: true,
  }),
}

const figee: SituationFigee = {
  employeuse: EmployeuseId(1),
  conseillerNumerique: true,
}

const modification = (
  situation: SituationFigee,
  identifiantV1: IdentifiantCraV1 | null,
): EnregistrementDeMediation => ({
  _tag: 'Modification',
  id,
  date,
  situation,
  creation: new Date('2026-11-05T08:00:00Z'),
  identifiantV1,
  precedente: { lieuActiviteId: null, suivis: [], anonymesOrphelins: [] },
})

const situationDuJour = {
  employeuse: { id: EmployeuseId(2), commune: paris },
  conseillerNumerique: false,
}

const situationConservee = {
  employeuse: { id: EmployeuseId(1), commune: lyon },
  conseillerNumerique: true,
}

describe('la situation de la saisie', () => {
  it.each<{
    cas: string
    ports: SituationDeLaSaisiePorts
    enregistrement: EnregistrementDeMediation
    date: DateDActivite
    attendu: Result<SituationDuJour, EmployeuseInconnue>
  }>([
    {
      cas: 'consulte la situation à la date d’une création',
      enregistrement: {
        _tag: 'Creation',
        id,
      } satisfies EnregistrementDeMediation,
      ports,
      date,
      attendu: success(situationDuJour),
    },
    {
      cas: 'conserve la situation figée quand la date ne change pas',
      ports,
      enregistrement: modification(figee, null),
      date,
      attendu: success(situationConservee),
    },
    {
      cas: 'consulte la situation à la nouvelle date quand la date change',
      ports,
      enregistrement: modification(figee, null),
      date: autreDate,
      attendu: success(situationDuJour),
    },
    {
      cas: 'conserve une situation figée sans employeuse',
      ports: sansEmployeuse,
      enregistrement: modification(
        { employeuse: null, conseillerNumerique: false },
        null,
      ),
      date,
      attendu: success({ employeuse: null, conseillerNumerique: false }),
    },
    {
      cas: 'garde l’employeuse d’origine d’un CRA v1 et le compte conseiller numérique, même à une autre date',
      ports: sansEmployeuse,
      enregistrement: modification(
        { employeuse: EmployeuseId(1), conseillerNumerique: false },
        IdentifiantCraV1('v1-42'),
      ),
      date: autreDate,
      attendu: success(situationConservee),
    },
    {
      cas: 'garde un CRA v1 sans employeuse, même à une autre date',
      ports: sansEmployeuse,
      enregistrement: modification(
        { employeuse: null, conseillerNumerique: false },
        IdentifiantCraV1('v1-43'),
      ),
      date: autreDate,
      attendu: success({ employeuse: null, conseillerNumerique: true }),
    },
    {
      cas: 'refuse une création sans employeuse à sa date',
      ports: sansEmployeuse,
      enregistrement: {
        _tag: 'Creation',
        id,
      } satisfies EnregistrementDeMediation,
      date,
      attendu: failure(EmployeuseInconnue()),
    },
    {
      cas: 'refuse de déplacer une activité à une date sans employeuse',
      ports: sansEmployeuse,
      enregistrement: modification(figee, null),
      date: autreDate,
      attendu: failure(EmployeuseInconnue()),
    },
  ])('$cas', async ({ ports, enregistrement, date, attendu }) => {
    expect(await situationDeLaSaisie(ports)({ enregistrement, date })).toEqual(
      attendu,
    )
  })

  it('fige l’identifiant de l’employeuse et le statut du jour', () => {
    expect(situationFigee(situationDuJour)).toEqual({
      employeuse: EmployeuseId(2),
      conseillerNumerique: false,
    })
  })

  it('fige l’absence d’employeuse', () => {
    expect(
      situationFigee({ employeuse: null, conseillerNumerique: true }),
    ).toEqual({ employeuse: null, conseillerNumerique: true })
  })
})
