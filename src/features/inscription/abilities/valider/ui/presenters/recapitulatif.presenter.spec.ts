import { describe, expect, it } from 'vitest'
import { cheminDeLEtape } from '@/features/inscription/ui/presenters/chemin-de-l-etape.presenter'
import { employeuseAffichee } from '@/features/inscription/ui/presenters/employeuse-affichee.presenter'
import { recapitulatifPresente } from './recapitulatif.presenter'

const user = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'camille@exemple.fr',
  name: 'Camille Martin',
  profilInscription: null,
  acceptationCgu: new Date('2026-07-01T00:00:00.000Z'),
  isConseillerNumerique: false,
  mediateur: null,
  coordinateur: null,
}

const recapitulatif = {
  lieuxActivite: ['Médiathèque'],
  nombreDeMediateursCoordonnes: 4,
  lieuxImportesLe: null,
}

const employeuse = employeuseAffichee({
  id: 42,
  nom: 'Association du numérique',
  adresse: '4 rue de la Rue',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69381',
  siret: '13002526500013',
  rna: null,
  nomReferent: null,
  courrielReferent: null,
  telephoneReferent: null,
})

const presente = (
  inscrit: Partial<Parameters<typeof recapitulatifPresente>[0]['user']>,
  lieuxImportesLe: Date | null = null,
) =>
  recapitulatifPresente({
    user: { ...user, ...inscrit },
    employeuse: null,
    recapitulatif: { ...recapitulatif, lieuxImportesLe },
  })

describe('récapitulatif de l’inscription', () => {
  it('reprend l’inscrit, ses lieux et le nombre de médiateurs coordonnés', () => {
    expect(presente({})).toMatchObject({
      user,
      lieuxActivite: ['Médiathèque'],
      mediateursCoordonnesCount: 4,
    })
  })

  it('montre l’employeuse de l’inscrit', () => {
    expect(
      recapitulatifPresente({ user, employeuse, recapitulatif })
        .structureEmployeuse,
    ).toEqual(employeuse)
  })

  it('ne montre aucune employeuse quand l’inscrit n’en a pas', () => {
    expect(presente({}).structureEmployeuse).toBeUndefined()
  })

  it('ramène un médiateur à ses lieux d’activité', () => {
    expect(
      presente({ mediateur: { id: '22222222-2222-2222-2222-222222222222' } })
        .backHref,
    ).toBe(cheminDeLEtape('lieux-activite'))
  })

  it('ramène un coordinateur au choix du rôle', () => {
    expect(presente({ profilInscription: 'Coordinateur' }).backHref).toBe(
      cheminDeLEtape('choisir-role'),
    )
  })

  it('ne ramène nulle part un inscrit sans profil', () => {
    expect(presente({}).backHref).toBeNull()
  })

  it('fait accepter les CGU à qui ne les a pas acceptées', () => {
    expect(presente({ acceptationCgu: null }).mustAcceptCgu).toBe(true)
  })

  it('ne fait pas accepter de nouveau les CGU déjà acceptées', () => {
    expect(presente({}).mustAcceptCgu).toBe(false)
  })

  it('laisse annuler l’inscription d’un conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'ConseillerNumerique' })
        .canCancelInscription,
    ).toBe(true)
  })

  it('ne laisse pas annuler l’inscription d’un coordinateur conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'CoordinateurConseillerNumerique' })
        .canCancelInscription,
    ).toBe(false)
  })

  it('nomme le rôle d’un conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'ConseillerNumerique' })
        .conseillerNumeriqueRole,
    ).toBe('ConseillerNumerique')
  })

  it('nomme le rôle d’un coordinateur conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'CoordinateurConseillerNumerique' })
        .conseillerNumeriqueRole,
    ).toBe('CoordinateurConseillerNumerique')
  })

  it('ne nomme aucun rôle de conseiller numérique à un médiateur', () => {
    expect(
      presente({ profilInscription: 'Mediateur' }).conseillerNumeriqueRole,
    ).toBeUndefined()
  })

  it('montre le lien d’assistance au coordinateur conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'CoordinateurConseillerNumerique' })
        .showConseillerNumeriqueSupportLink,
    ).toBe(true)
  })

  it('ne montre pas le lien d’assistance au conseiller numérique', () => {
    expect(
      presente({ profilInscription: 'ConseillerNumerique' })
        .showConseillerNumeriqueSupportLink,
    ).toBe(false)
  })

  it('montre trois étapes au médiateur', () => {
    expect(
      presente({ profilInscription: 'Mediateur' }).showInscriptionSteps,
    ).toBe(3)
  })

  it('montre trois étapes au conseiller numérique dont les lieux ne sont pas importés', () => {
    expect(
      presente({ profilInscription: 'ConseillerNumerique' })
        .showInscriptionSteps,
    ).toBe(3)
  })

  it('ne montre pas les étapes au conseiller numérique dont les lieux sont importés', () => {
    expect(
      presente(
        { profilInscription: 'ConseillerNumerique' },
        new Date('2026-07-01T00:00:00.000Z'),
      ).showInscriptionSteps,
    ).toBeNull()
  })

  it('ne montre pas les étapes au coordinateur', () => {
    expect(
      presente({ profilInscription: 'Coordinateur' }).showInscriptionSteps,
    ).toBeNull()
  })
})
