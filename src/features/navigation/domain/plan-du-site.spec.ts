import { describe, expect, it } from 'vitest'
import { pageDuPlan, planDuSite, visiteurDuSite } from './plan-du-site'

const accueil = pageDuPlan({ chemin: '/', titre: 'Accueil', acces: 'Anonyme' })
const cgu = pageDuPlan({ chemin: '/cgu', titre: 'CGU', acces: 'Public' })
const aide = pageDuPlan({ chemin: '/aide', titre: 'Aide', acces: 'Compte' })
const tags = pageDuPlan({
  chemin: '/administration/tags',
  titre: 'Tags',
  acces: 'Administration',
})
const coop = pageDuPlan({
  chemin: '/coop',
  titre: 'Ma coop',
  acces: 'MediateurOuCoordinateur',
})
const fiches = pageDuPlan({
  chemin: '/coop/fiches',
  titre: 'Fiches',
  acces: 'Mediateur',
})
const creerUneFiche = pageDuPlan({
  chemin: '/coop/fiches/creer',
  titre: 'Créer une fiche',
  acces: 'Mediateur',
})
const animation = pageDuPlan({
  chemin: '/coop/fiches/animation',
  titre: 'Animation',
  acces: 'Coordinateur',
})

const planPour = planDuSite([
  accueil,
  cgu,
  aide,
  tags,
  coop,
  fiches,
  creerUneFiche,
  animation,
])

const pagesPubliquesDUnCompte = {
  rubrique: 'PagesPubliques',
  pages: [
    { ...cgu, sousPages: [] },
    { ...aide, sousPages: [] },
  ],
}

describe('le plan du site', () => {
  it('ne montre que les pages publiques à une personne non connectée', () => {
    expect(planPour(visiteurDuSite(null))).toEqual([
      {
        rubrique: 'PagesPubliques',
        pages: [
          { ...accueil, sousPages: [] },
          { ...cgu, sousPages: [] },
        ],
      },
    ])
  })

  it('ne montre pas la coop tant que l’inscription est inachevée', () => {
    expect(
      planPour(
        visiteurDuSite({
          role: 'User',
          inscriptionAchevee: false,
          mediateur: true,
          coordinateur: false,
        }),
      ),
    ).toEqual([pagesPubliquesDUnCompte])
  })

  it('montre l’administration à un compte d’administration', () => {
    expect(
      planPour(
        visiteurDuSite({
          role: 'Admin',
          inscriptionAchevee: true,
          mediateur: false,
          coordinateur: false,
        }),
      ),
    ).toEqual([
      { rubrique: 'Administration', pages: [{ ...tags, sousPages: [] }] },
      pagesPubliquesDUnCompte,
    ])
  })

  it('range les pages d’un médiateur sous leur page parente', () => {
    expect(
      planPour(
        visiteurDuSite({
          role: 'User',
          inscriptionAchevee: true,
          mediateur: true,
          coordinateur: false,
        }),
      ),
    ).toEqual([
      {
        rubrique: 'Coop',
        pages: [
          { ...coop, sousPages: [] },
          { ...fiches, sousPages: [{ ...creerUneFiche, sousPages: [] }] },
        ],
      },
      pagesPubliquesDUnCompte,
    ])
  })

  it('remonte une page dont la page parente est inaccessible', () => {
    expect(
      planPour(
        visiteurDuSite({
          role: 'User',
          inscriptionAchevee: true,
          mediateur: false,
          coordinateur: true,
        }),
      ),
    ).toEqual([
      {
        rubrique: 'Coop',
        pages: [
          { ...coop, sousPages: [] },
          { ...animation, sousPages: [] },
        ],
      },
      pagesPubliquesDUnCompte,
    ])
  })

  it('reconnaît un visiteur à l’inscription inachevée', () => {
    expect(
      visiteurDuSite({
        role: 'User',
        inscriptionAchevee: false,
        mediateur: true,
        coordinateur: false,
      }),
    ).toEqual({ _tag: 'InscriptionInachevee' })
  })
})
