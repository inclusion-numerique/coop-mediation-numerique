import { describe, expect, it } from 'vitest'
import { etapeFranchie, mesureDeLEtape } from './etape-franchie.presenter'

describe('étape franchie de l’inscription', () => {
  it.each<[string, string, string, string | null]>([
    [
      'le profil, en passant à la vérification',
      '/inscription/choisir-role',
      '/inscription/verifier-informations',
      'profile',
    ],
    [
      'le profil, en passant directement au récapitulatif',
      '/inscription/choisir-role',
      '/inscription/recapitulatif',
      'profile',
    ],
    [
      'la vérification, en passant aux lieux',
      '/inscription/verifier-informations',
      '/inscription/lieux-activite',
      'verification',
    ],
    [
      'la vérification, en passant à l’employeuse',
      '/inscription/verifier-informations',
      '/inscription/renseigner-structure-employeuse',
      'verification',
    ],
    [
      'l’employeuse, en passant aux lieux',
      '/inscription/renseigner-structure-employeuse',
      '/inscription/lieux-activite',
      'employer',
    ],
    [
      'les lieux, en passant au récapitulatif',
      '/inscription/lieux-activite',
      '/inscription/recapitulatif',
      'locations',
    ],
    [
      'les lieux, depuis la question sur l’employeuse',
      '/inscription/lieux-activite/structure-employeuse',
      '/inscription/recapitulatif',
      'locations',
    ],
    [
      'aucune, en restant dans les lieux',
      '/inscription/lieux-activite/structure-employeuse',
      '/inscription/lieux-activite',
      null,
    ],
    [
      'aucune, en revenant en arrière',
      '/inscription/recapitulatif',
      '/inscription/lieux-activite',
      null,
    ],
    [
      'aucune, en arrivant dans l’inscription',
      '/inscription/initialiser',
      '/inscription/choisir-role',
      null,
    ],
    [
      'aucune, en arrivant depuis une autre page',
      '/connexion',
      '/inscription/choisir-role',
      null,
    ],
    [
      'aucune, en quittant l’inscription',
      '/inscription/choisir-role',
      '/',
      null,
    ],
  ])('%s', (_, precedent, courant, attendue) => {
    expect(etapeFranchie({ precedent, courant })).toBe(attendue)
  })

  it('mesure l’étape franchie', () => {
    expect(mesureDeLEtape('validation')).toStrictEqual({
      categorie: 'Signup',
      action: 'step_completed',
      nom: 'validation',
    })
  })
})
