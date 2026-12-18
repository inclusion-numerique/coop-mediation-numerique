import { describe, expect, it } from 'vitest'
import { profilInscriptionLabels } from '@/features/inscription/domain'
import { cheminDeLEtape } from '@/features/inscription/ui/presenters/chemin-de-l-etape.presenter'
import { donneesDeVerifierInformations } from './verifier-informations.presenter'

const structure = { nom: 'Association du numérique', codeInsee: '69381' }

const inscrit = {
  profilInscription: 'Mediateur' as const,
  isConseillerNumerique: false,
  name: 'Camille Martin',
  email: 'camille@exemple.fr',
  emplois: [{ structure }],
}

describe('données de la vérification des informations', () => {
  it('reprend le nom et le courriel de l’inscrit', () => {
    expect(donneesDeVerifierInformations(inscrit)).toMatchObject({
      name: 'Camille Martin',
      email: 'camille@exemple.fr',
    })
  })

  it('ramène au choix du rôle', () => {
    expect(donneesDeVerifierInformations(inscrit).backHref).toBe(
      cheminDeLEtape('choisir-role'),
    )
  })

  it('nomme le profil de l’inscrit', () => {
    expect(donneesDeVerifierInformations(inscrit).profilLabel).toBe(
      profilInscriptionLabels.Mediateur,
    )
  })

  it('dit que le profil d’un inscrit sans profil n’est pas renseigné', () => {
    expect(
      donneesDeVerifierInformations({ ...inscrit, profilInscription: null })
        .profilLabel,
    ).toBe('Non renseigné')
  })

  it('mène le médiateur qui a un emploi à sa structure employeuse comme lieu', () => {
    expect(donneesDeVerifierInformations(inscrit).nextStepPath).toBe(
      `${cheminDeLEtape('lieux-activite')}/structure-employeuse`,
    )
  })

  it('mène le médiateur sans emploi au renseignement de sa structure employeuse', () => {
    expect(
      donneesDeVerifierInformations({ ...inscrit, emplois: [] }).nextStepPath,
    ).toBe(cheminDeLEtape('renseigner-structure-employeuse'))
  })

  it('mène le coordinateur au récapitulatif', () => {
    expect(
      donneesDeVerifierInformations({
        ...inscrit,
        profilInscription: 'Coordinateur',
      }).nextStepPath,
    ).toBe(cheminDeLEtape('recapitulatif'))
  })

  it('montre la structure du premier emploi', () => {
    expect(donneesDeVerifierInformations(inscrit).structureEmployeuse).toEqual(
      structure,
    )
  })

  it('montre un nom vide pour une structure sans nom', () => {
    expect(
      donneesDeVerifierInformations({
        ...inscrit,
        emplois: [{ structure: { nom: null, codeInsee: null } }],
      }).structureEmployeuse,
    ).toEqual({ nom: '', codeInsee: null })
  })

  it('ne montre aucune structure à l’inscrit sans emploi', () => {
    expect(
      donneesDeVerifierInformations({ ...inscrit, emplois: [] })
        .structureEmployeuse,
    ).toBeUndefined()
  })

  it('laisse modifier son employeuse au médiateur', () => {
    expect(donneesDeVerifierInformations(inscrit).employeuseModifiable).toBe(
      true,
    )
  })

  it('ne laisse pas modifier son employeuse au conseiller numérique', () => {
    expect(
      donneesDeVerifierInformations({ ...inscrit, isConseillerNumerique: true })
        .employeuseModifiable,
    ).toBe(false)
  })

  it('ne laisse rien modifier à l’inscrit sans emploi', () => {
    expect(
      donneesDeVerifierInformations({ ...inscrit, emplois: [] })
        .employeuseModifiable,
    ).toBe(false)
  })
})
