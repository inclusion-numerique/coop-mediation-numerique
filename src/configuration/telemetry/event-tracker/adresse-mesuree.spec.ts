import { describe, expect, it } from 'vitest'
import { adresseMesuree } from './adresse-mesuree'

const SITE = 'https://coop.test'

describe('adresse transmise à la mesure d’audience', () => {
  it.each([
    [
      'retire le compte rendu en cours de saisie',
      '/coop/mes-activites/cra/individuel?v=eJyrVs',
      '/coop/mes-activites/cra/individuel',
    ],
    [
      'retire le compte rendu repris à la création d’un bénéficiaire',
      '/coop/mes-beneficiaires/nouveau?cra=eJyrVs',
      '/coop/mes-beneficiaires/nouveau',
    ],
    [
      'retire l’adresse de retour, qui contient d’autres paramètres',
      '/coop/mes-activites/cra/individuel?retour=%2Fcoop%2Fcra%3Fv%3DeJyrVs',
      '/coop/mes-activites/cra/individuel',
    ],
    [
      'retire la page demandée avant la connexion',
      '/connexion?suivant=%2Finvitations%2FeJyrVs',
      '/connexion',
    ],
    [
      'retire le nom cherché parmi les bénéficiaires',
      '/coop/mes-beneficiaires?recherche=Dupont&page=2',
      '/coop/mes-beneficiaires?page=2',
    ],
    [
      'garde les autres recherches',
      '/administration/lieux-activite?recherche=mediatheque&page=2',
      '/administration/lieux-activite?recherche=mediatheque&page=2',
    ],
    [
      'garde les filtres',
      '/coop/mes-statistiques?du=2026-01-01&au=2026-02-01',
      '/coop/mes-statistiques?du=2026-01-01&au=2026-02-01',
    ],
    [
      'remplace l’identifiant d’une fiche',
      '/coop/mes-beneficiaires/6610e651-a4cd-4297-8c7f-138284c4ee3c/modifier',
      '/coop/mes-beneficiaires/[id]/modifier',
    ],
    [
      'masque le code d’une invitation',
      '/invitations/eJyrVs/refuser',
      '/invitations/[masque]/refuser',
    ],
    [
      'masque un lien de partage de statistiques',
      '/statistiques/6610e651-a4cd-4297-8c7f-138284c4ee3c?du=2026-01-01',
      '/statistiques/[masque]?du=2026-01-01',
    ],
    ['retire l’ancre', '/coop#contenu', '/coop'],
  ])('%s', (_, adresse, attendue) => {
    expect(adresseMesuree(`${SITE}${adresse}`)).toBe(`${SITE}${attendue}`)
  })

  it('laisse vide une page d’origine absente', () => {
    expect(adresseMesuree('')).toBe('')
  })
})
