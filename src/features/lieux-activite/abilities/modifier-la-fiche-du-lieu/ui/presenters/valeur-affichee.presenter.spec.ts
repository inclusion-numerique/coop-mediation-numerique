import {
  Adresse,
  Contact,
  Courriel,
  Horaires,
  Nom,
  Presentation,
  Service,
  Services,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { VisibiliteCartographie } from '../../../../domain/cartographie-nationale/visibilite-cartographie'
import { affichee } from './valeur-affichee.presenter'

describe('une valeur comparée, mise en mots pour l’écran', () => {
  it('est absente quand la source n’en dit rien', () => {
    expect(affichee('horaires', null)).toEqual({ _tag: 'Absente' })
  })

  it('montre un nom tel quel', () => {
    expect(affichee('nom', Nom('Tiers-lieu du Port'))).toEqual({
      _tag: 'Texte',
      texte: 'Tiers-lieu du Port',
    })
  })

  it('écrit l’adresse en une ligne, complément compris', () => {
    expect(
      affichee(
        'adresse',
        Adresse({
          voie: '12 quai du Port',
          commune: 'Rochefort',
          code_postal: '17300',
          complement_adresse: 'Bâtiment B',
        }),
      ),
    ).toEqual({
      _tag: 'Texte',
      texte: '12 quai du Port, Bâtiment B, 17300 Rochefort',
    })
  })

  it.each<['Publie' | 'NonPublie', string]>([
    ['Publie', 'Visible sur la cartographie nationale'],
    ['NonPublie', 'Masqué sur la cartographie nationale'],
  ])('dit la visibilité %s', (visibilite, texte) => {
    expect(affichee('visibilite', VisibiliteCartographie(visibilite))).toEqual({
      _tag: 'Texte',
      texte,
    })
  })

  it('est absente pour une liste vide', () => {
    expect(affichee('services', Services([]))).toEqual({ _tag: 'Absente' })
  })

  it('montre en texte une liste d’une seule valeur', () => {
    expect(
      affichee('services', Services([Service.AideAuxDemarchesAdministratives])),
    ).toEqual({ _tag: 'Texte', texte: Service.AideAuxDemarchesAdministratives })
  })

  it('empile une liste de plusieurs valeurs', () => {
    expect(
      affichee(
        'services',
        Services([
          Service.AideAuxDemarchesAdministratives,
          Service.ComprehensionDuMondeNumerique,
        ]),
      ),
    ).toEqual({
      _tag: 'Liste',
      valeurs: [
        Service.AideAuxDemarchesAdministratives,
        Service.ComprehensionDuMondeNumerique,
      ],
    })
  })

  it('énumère le téléphone, les courriels et les sites du contact', () => {
    expect(
      affichee(
        'contact',
        Contact({
          telephone: '+33180059880',
          courriels: [Courriel('contact@example.fr')],
          site_web: [Url('https://example.fr')],
        }),
      ),
    ).toEqual({
      _tag: 'Liste',
      valeurs: ['01 80 05 98 80', 'contact@example.fr', 'https://example.fr'],
    })
  })

  it('est absente pour un contact vide', () => {
    expect(affichee('contact', Contact({}))).toEqual({ _tag: 'Absente' })
  })

  it('garde les horaires dans leur notation', () => {
    expect(affichee('horaires', Horaires('Mo 09:00-12:00'))).toEqual({
      _tag: 'Horaires',
      osm: 'Mo 09:00-12:00',
    })
  })

  it('joint le résumé et le détail de la présentation', () => {
    expect(
      affichee(
        'presentation',
        Presentation({ resume: 'Un tiers-lieu', detail: 'Ouvert à tous' }),
      ),
    ).toEqual({ _tag: 'Texte', texte: 'Un tiers-lieu — Ouvert à tous' })
  })

  it('écrit l’adresse sans complément quand elle n’en a pas', () => {
    expect(
      affichee(
        'adresse',
        Adresse({
          voie: '12 quai du Port',
          commune: 'Rochefort',
          code_postal: '17300',
        }),
      ),
    ).toEqual({ _tag: 'Texte', texte: '12 quai du Port, 17300 Rochefort' })
  })
})
