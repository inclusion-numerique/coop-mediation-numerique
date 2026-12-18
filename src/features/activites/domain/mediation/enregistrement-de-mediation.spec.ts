import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import { DateDActivite } from '../date-d-activite'
import {
  ActiviteIntrouvable,
  LieuInutilisable,
  RendezVousIndisponible,
  TypeDActiviteIncompatible,
} from '../errors'
import { ActiviteId } from '../identifiants/activite-id'
import { EmployeuseId } from '../identifiants/employeuse-id'
import { IdentifiantCraV1 } from '../identifiants/identifiant-cra-v1'
import { LieuActiviteId } from '../identifiants/lieu-activite-id'
import { MediateurId } from '../identifiants/mediateur-id'
import { RdvId } from '../identifiants/rdv-id'
import type { ActiviteDeMediationExistante } from '../ports'
import {
  creationOuModification,
  type EnregistrementDeMediation,
  enregistrementDeMediation,
  lieuVerifie,
  rendezVousVerifie,
} from './enregistrement-de-mediation'
import { TypeDActivite } from './type-d-activite'

const nouvelId = ActiviteId('a0000000-0000-4000-8000-000000000001')

const activiteId = ActiviteId('a0000000-0000-4000-8000-000000000002')

const mediateurId = MediateurId('c0000000-0000-4000-8000-000000000001')

const lieuActiviteId = LieuActiviteId('d0000000-0000-4000-8000-000000000001')

const creationExistante = new Date('2026-11-01T08:00:00Z')

const maintenant = new Date('2026-11-10T08:00:00Z')

const identifiantV1 = IdentifiantCraV1('cra-v1-42')

const precedente = { lieuActiviteId, suivis: [], anonymesOrphelins: [] }

const existante: ActiviteDeMediationExistante = {
  type: TypeDActivite('Individuel'),
  date: DateDActivite('2026-11-05'),
  situation: { employeuse: EmployeuseId(5), conseillerNumerique: true },
  creation: creationExistante,
  identifiantV1,
  precedente,
}

const creation: EnregistrementDeMediation = { _tag: 'Creation', id: nouvelId }

const modification: EnregistrementDeMediation = {
  _tag: 'Modification',
  id: activiteId,
  date: existante.date,
  situation: existante.situation,
  creation: creationExistante,
  identifiantV1,
  precedente,
}

describe('enregistrement d’une activité de médiation', () => {
  it('crée une activité sans identifiant sous un nouvel identifiant', async () => {
    expect(
      await enregistrementDeMediation({
        activiteDuMediateur: async () => null,
        nouvelIdentifiant: () => nouvelId,
      })({ id: null, type: TypeDActivite('Individuel'), mediateurId }),
    ).toEqual(success(creation))
  })

  it('modifie une activité existante en gardant sa situation et son origine', async () => {
    expect(
      await enregistrementDeMediation({
        activiteDuMediateur: async () => existante,
        nouvelIdentifiant: () => nouvelId,
      })({ id: activiteId, type: TypeDActivite('Individuel'), mediateurId }),
    ).toEqual(success(modification))
  })

  it('refuse de modifier une activité introuvable chez le médiateur', async () => {
    expect(
      await enregistrementDeMediation({
        activiteDuMediateur: async () => null,
        nouvelIdentifiant: () => nouvelId,
      })({ id: activiteId, type: TypeDActivite('Individuel'), mediateurId }),
    ).toEqual(failure(ActiviteIntrouvable()))
  })

  it('refuse de changer le type d’une activité', async () => {
    expect(
      await enregistrementDeMediation({
        activiteDuMediateur: async () => existante,
        nouvelIdentifiant: () => nouvelId,
      })({ id: activiteId, type: TypeDActivite('Collectif'), mediateurId }),
    ).toEqual(failure(TypeDActiviteIncompatible()))
  })
})

describe('lieu vérifié', () => {
  it('ne vérifie pas un lieu qui n’est pas un lieu d’activité', async () => {
    expect(
      await lieuVerifie({ lieuUtilisable: async () => false })({
        lieu: { _tag: 'ADistance' },
        enregistrement: creation,
      }),
    ).toEqual(success(null))
  })

  it('accepte un lieu d’activité utilisable', async () => {
    expect(
      await lieuVerifie({ lieuUtilisable: async () => true })({
        lieu: { _tag: 'LieuActivite', lieuActiviteId },
        enregistrement: modification,
      }),
    ).toEqual(success(null))
  })

  it('refuse un lieu d’activité inutilisable', async () => {
    expect(
      await lieuVerifie({ lieuUtilisable: async () => false })({
        lieu: { _tag: 'LieuActivite', lieuActiviteId },
        enregistrement: creation,
      }),
    ).toEqual(failure(LieuInutilisable()))
  })
})

describe('rendez-vous vérifié', () => {
  it.each([
    ['d’un autre médiateur', true, false],
    ['déjà saisi dans une autre activité', false, true],
  ])('refuse un rendez-vous %s', async (_, dUnAutre, dejaSaisi) => {
    expect(
      await rendezVousVerifie({
        rendezVousDUnAutreMediateur: async () => dUnAutre,
        rendezVousDejaSaisi: async () => dejaSaisi,
      })({ rdvId: RdvId(4), activiteId, mediateurId }),
    ).toEqual(failure(RendezVousIndisponible()))
  })

  it('accepte un rendez-vous disponible', async () => {
    expect(
      await rendezVousVerifie({
        rendezVousDUnAutreMediateur: async () => false,
        rendezVousDejaSaisi: async () => false,
      })({ rdvId: RdvId(4), activiteId, mediateurId }),
    ).toEqual(success(null))
  })

  it('ne vérifie rien sans rendez-vous', async () => {
    expect(
      await rendezVousVerifie({
        rendezVousDUnAutreMediateur: async () => true,
        rendezVousDejaSaisi: async () => true,
      })({ rdvId: null, activiteId, mediateurId }),
    ).toEqual(success(null))
  })
})

describe('création ou modification', () => {
  it('date une création de maintenant, sans identifiant de la V1', () => {
    expect(creationOuModification(creation, maintenant)).toEqual({
      creation: maintenant,
      identifiantV1: null,
    })
  })

  it('garde la date de création et l’identifiant de la V1 d’une modification', () => {
    expect(creationOuModification(modification, maintenant)).toEqual({
      creation: creationExistante,
      identifiantV1,
    })
  })
})
