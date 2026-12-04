import { describe, expect, it } from 'vitest'
import { Commune } from '../commune'
import { DateDActivite } from '../date-d-activite'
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
    enregistrement: EnregistrementDeMediation
    date: DateDActivite
    attendu: SituationDuJour
  }>([
    {
      cas: 'consulte la situation à la date d’une création',
      enregistrement: {
        _tag: 'Creation',
        id,
      } satisfies EnregistrementDeMediation,
      date,
      attendu: situationDuJour,
    },
    {
      cas: 'conserve la situation figée quand la date ne change pas',
      enregistrement: modification(figee, null),
      date,
      attendu: situationConservee,
    },
    {
      cas: 'consulte la situation à la nouvelle date quand la date change',
      enregistrement: modification(figee, null),
      date: autreDate,
      attendu: situationDuJour,
    },
    {
      cas: 'conserve une situation figée sans employeuse',
      enregistrement: modification(
        { employeuse: null, conseillerNumerique: false },
        null,
      ),
      date,
      attendu: { employeuse: null, conseillerNumerique: false },
    },
    {
      cas: 'garde l’employeuse d’origine d’un CRA v1 et le compte conseiller numérique, même à une autre date',
      enregistrement: modification(
        { employeuse: EmployeuseId(1), conseillerNumerique: false },
        IdentifiantCraV1('v1-42'),
      ),
      date: autreDate,
      attendu: situationConservee,
    },
  ])('$cas', async ({ enregistrement, date, attendu }) => {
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
