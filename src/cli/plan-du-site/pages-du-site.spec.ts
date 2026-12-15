import { describe, expect, it } from 'vitest'
import { pagesDuSite, pagesSansTitre } from './pages-du-site'

const page = (fichier: string, titre: string, controle = '') => ({
  fichier,
  source: `export const metadata = {\n  title: metadataTitle('${titre}'),\n}\nconst Page = async () => {\n  ${controle}\n  return <Contenu />\n}`,
})

describe('les pages du site', () => {
  it('lit l’adresse et le titre d’une page publique', () => {
    expect(pagesDuSite([page('(public)/cgu/page.tsx', 'CGU')])).toEqual([
      { chemin: '/cgu', titre: 'CGU', acces: 'Public' },
    ])
  })

  it('lit un titre écrit sur plusieurs lignes', () => {
    expect(
      pagesDuSite([
        {
          fichier: '(public)/aide/page.tsx',
          source: 'title: metadataTitle(\n    "Centre d\'aide",\n  ),',
        },
      ]),
    ).toEqual([{ chemin: '/aide', titre: "Centre d'aide", acces: 'Public' }])
  })

  it.each([
    ['authenticateAdmin()', 'Administration'],
    ['authenticateMediateur()', 'Mediateur'],
    ['authenticateCoordinateur()', 'Coordinateur'],
    ['authenticateMediateurOrCoordinateur()', 'MediateurOuCoordinateur'],
    ['authenticateUser()', 'Compte'],
  ])('déduit l’accès du contrôle %s', (controle, acces) => {
    expect(
      pagesDuSite([page('espace/page.tsx', 'Espace', `await ${controle}`)]),
    ).toEqual([{ chemin: '/espace', titre: 'Espace', acces }])
  })

  it('donne à une page sans contrôle précis l’accès de sa page parente', () => {
    expect(
      pagesDuSite([
        page('fiches/page.tsx', 'Fiches', 'await authenticateMediateur()'),
        page('fiches/importer/page.tsx', 'Importer'),
      ]),
    ).toEqual([
      { chemin: '/fiches', titre: 'Fiches', acces: 'Mediateur' },
      { chemin: '/fiches/importer', titre: 'Importer', acces: 'Mediateur' },
    ])
  })

  it('réserve l’accueil public aux personnes non connectées', () => {
    expect(pagesDuSite([page('(public)/page.tsx', 'Accueil')])).toEqual([
      { chemin: '/', titre: 'Accueil', acces: 'Anonyme' },
    ])
  })

  it('écarte une page dont l’adresse dépend d’un identifiant', () => {
    expect(pagesDuSite([page('fiches/[id]/page.tsx', 'Fiche')])).toEqual([])
  })

  it('écarte les étapes d’un parcours', () => {
    expect(
      pagesDuSite([
        page('inscription/recapitulatif/page.tsx', 'Récapitulatif'),
      ]),
    ).toEqual([])
  })
})

describe('les pages sans titre', () => {
  it('signale une page qui affiche un contenu sans titre', () => {
    expect(
      pagesSansTitre([
        { fichier: 'cgu/page.tsx', source: 'const Page = () => <CguPage />' },
      ]),
    ).toEqual(['cgu/page.tsx'])
  })

  it('accepte une page qui a un titre', () => {
    expect(pagesSansTitre([page('cgu/page.tsx', 'CGU')])).toEqual([])
  })

  it('accepte une page qui ne fait que rediriger', () => {
    expect(
      pagesSansTitre([
        {
          fichier: 'aide/page.tsx',
          source: "const Page = () => redirect('/')",
        },
      ]),
    ).toEqual([])
  })
})
