import { describe, expect, it } from 'vitest'
import { employeuseAffichee } from './employeuse-affichee.presenter'

const employeuse = {
  id: 42,
  nom: 'Association du numérique',
  adresse: '4 rue de la Rue',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69381',
  siret: '13002526500013',
  rna: 'W691234567',
  nomReferent: 'Camille Martin',
  courrielReferent: 'camille.martin@exemple.fr',
  telephoneReferent: '+33612345678',
}

describe('employeuse affichée', () => {
  it('reprend l’employeuse, sans complément d’adresse', () => {
    expect(employeuseAffichee(employeuse)).toEqual({
      ...employeuse,
      complementAdresse: null,
    })
  })

  it('montre un nom vide pour une employeuse sans nom', () => {
    expect(employeuseAffichee({ ...employeuse, nom: null }).nom).toBe('')
  })
})
