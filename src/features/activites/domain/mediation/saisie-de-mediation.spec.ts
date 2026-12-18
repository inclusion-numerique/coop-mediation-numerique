import { describe, expect, it } from 'vitest'
import { Commune } from '../commune'
import { EmployeuseId } from '../identifiants/employeuse-id'
import { IdentifiantCraV1 } from '../identifiants/identifiant-cra-v1'
import { LieuActiviteId } from '../identifiants/lieu-activite-id'
import { RdvId } from '../identifiants/rdv-id'
import {
  type LieuSaisi,
  lieuDeLaSaisie,
  origineDeLaSaisie,
} from './saisie-de-mediation'

const lyon = Commune({ nom: 'Lyon', codePostal: '69001', codeInsee: '69123' })

const employeuse = { id: EmployeuseId(17), commune: lyon }

const identifiantV1 = IdentifiantCraV1('cra-v1-42')

describe('lieu de la saisie', () => {
  it('rattache une activité à distance à la commune de l’employeuse', () => {
    expect(lieuDeLaSaisie({ _tag: 'ADistance' }, employeuse)).toEqual({
      _tag: 'ADistance',
      communeDeRattachement: lyon,
    })
  })

  it('garde le lieu d’activité saisi', () => {
    const lieu: LieuSaisi = {
      _tag: 'LieuActivite',
      lieuActiviteId: LieuActiviteId('d0000000-0000-4000-8000-000000000001'),
    }
    expect(lieuDeLaSaisie(lieu, employeuse)).toEqual(lieu)
  })
})

describe('origine de la saisie', () => {
  it('reconnaît une activité saisie à la main', () => {
    expect(origineDeLaSaisie({ rdvId: null, identifiantV1: null })).toEqual({
      _tag: 'Saisie',
    })
  })

  it('reconnaît une activité issue d’un rendez-vous', () => {
    expect(origineDeLaSaisie({ rdvId: RdvId(4), identifiantV1: null })).toEqual(
      { _tag: 'RendezVous', rdvId: 4 },
    )
  })

  it('garde l’origine V1 d’une activité importée, même liée à un rendez-vous', () => {
    expect(origineDeLaSaisie({ rdvId: RdvId(4), identifiantV1 })).toEqual({
      _tag: 'ImportV1',
      identifiant: identifiantV1,
    })
  })
})
