import { execFile, spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { promisify } from 'node:util'

const PREFIXE_GHERKIN = /^Fonctionnalité\s*:\s*/
const EXTENSION_MARKDOWN = /\.md$/
const PROLOGUE_AVANT_LE_SVG = /^[\s\S]*?(?=<svg)/
const FICHIER_DE_L_INFRASTRUCTURE =
  /\.tf$|^\.terraform\.lock\.hcl$|^alertes-sentry\.json$/

const CONTENU = 'docs/site/src/content/docs'
const ANNEXES = 'docs/site/annexes'
const DEPOT =
  'https://github.com/inclusion-numerique/coop-mediation-numerique/blob/main/'
const FEATURES = 'src/features'
const INFRASTRUCTURE = 'infrastructure'
const ANALYSE_DES_BUNDLES = '.next/diagnostics/analyze'
const BASE = process.env.BASE ?? ''

const OCTETS_PAR_KIO = 1024
const OCTETS_PAR_MIO = OCTETS_PAR_KIO * OCTETS_PAR_KIO
const SORTIE_MAXIMALE_D_UNE_GENERATION_EN_MIO = 256
const SORTIE_MAXIMALE_D_UNE_COMMANDE_EN_MIO = 64

const lire = (chemin) => readFileSync(chemin, 'utf8')

const sousDossiers = (dossier) =>
  readdirSync(dossier, { withFileTypes: true })
    .filter((entree) => entree.isDirectory())
    .map((entree) => entree.name)
    .sort()

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/

const PREMIER_TITRE = /^# (.+)\n?/m

const decouper = (texte) => {
  const frontmatter = texte.match(FRONTMATTER)
  const corps = frontmatter ? texte.slice(frontmatter[0].length) : texte
  const titre = corps.match(PREMIER_TITRE)
  return {
    frontmatter: frontmatter ? frontmatter[1] : null,
    titre: titre ? titre[1].trim() : null,
    corps: titre ? corps.replace(PREMIER_TITRE, '') : corps,
  }
}

const page = ({ titre, frontmatter = null, corps }) =>
  `---\n${[`title: ${JSON.stringify(titre)}`, frontmatter]
    .filter(Boolean)
    .join('\n')}\n---\n\n${corps.trimStart()}`

const url = (vers) => `${BASE}/${vers}/`

const LIEN = /\]\((?!https?:|mailto:|#)([^)\s]+)\)/g

const DEFINITION_DE_LIEN = /^(\[[^\]]+\]:[ \t]*)(?!https?:|mailto:|#)(\S+)/gm

const resoudre = ({ cible, source, slugs }) => {
  const [chemin, ancre] = cible.split('#')
  const resolu = posix.normalize(posix.join(dirname(source), chemin))
  const suffixe = ancre ? `#${ancre}` : ''
  return slugs.has(resolu)
    ? `${url(slugs.get(resolu))}${suffixe}`
    : `${DEPOT}${resolu}${suffixe}`
}

const reecrireLesLiens = ({ corps, source, slugs }) =>
  corps
    .replace(LIEN, (_, cible) => `](${resoudre({ cible, source, slugs })})`)
    .replace(
      DEFINITION_DE_LIEN,
      (_, debut, cible) => `${debut}${resoudre({ cible, source, slugs })}`,
    )

const sansPrefixeGherkin = (titre) => titre.replace(PREFIXE_GHERKIN, '')

const decisions = readdirSync('docs/decisions')
  .filter((fichier) => fichier.endsWith('.md') && fichier !== 'adr-template.md')
  .sort()
  .map((fichier) => ({
    source: `docs/decisions/${fichier}`,
    slug:
      fichier === 'README.md'
        ? 'decisions'
        : `decisions/${fichier.replace(EXTENSION_MARKDOWN, '')}`,
    titreParDefaut: "Décisions d'architecture",
  }))

const guidesDExploitation = readdirSync('docs/exploitation')
  .filter((fichier) => fichier.endsWith('.md'))
  .sort()
  .map((fichier) => ({
    source: `docs/exploitation/${fichier}`,
    slug: `exploitation/${fichier.replace(EXTENSION_MARKDOWN, '')}`,
    titreParDefaut: 'Exploitation',
  }))

const specifications = sousDossiers(FEATURES).flatMap((feature) => [
  ...[`${FEATURES}/${feature}/${feature}.feature.md`]
    .filter((source) => existsSync(source))
    .map((source) => ({
      source,
      slug: `specifications/${feature}`,
      titreParDefaut: feature,
    })),
  ...(existsSync(`${FEATURES}/${feature}/abilities`)
    ? sousDossiers(`${FEATURES}/${feature}/abilities`)
    : []
  )
    .map((ability) => ({
      source: `${FEATURES}/${feature}/abilities/${ability}/${ability}.ability.md`,
      slug: `specifications/${feature}/${ability}`,
      titreParDefaut: ability,
    }))
    .filter(({ source }) => existsSync(source)),
])

const pagesDuDepot = [...decisions, ...guidesDExploitation, ...specifications]

const slugs = new Map(pagesDuDepot.map(({ source, slug }) => [source, slug]))

const pageDuDepot = ({ source, slug, titreParDefaut }) => {
  const { frontmatter, titre, corps } = decouper(lire(source))
  return {
    slug,
    contenu: page({
      titre: sansPrefixeGherkin(titre ?? titreParDefaut),
      frontmatter,
      corps: reecrireLesLiens({ corps, source, slugs }),
    }),
  }
}

const depcruise = async (arguments_) =>
  (
    await promisify(execFile)('node_modules/.bin/depcruise', arguments_, {
      encoding: 'utf8',
      maxBuffer: SORTIE_MAXIMALE_D_UNE_GENERATION_EN_MIO * OCTETS_PAR_MIO,
    })
  ).stdout

const grapheDeLaFeature = (feature) =>
  depcruise([
    'src',
    '--config',
    '.dependency-cruiser.cjs',
    '--include-only',
    `^src/features/${feature}/`,
    '--collapse',
    '^src/features/[^/]+/abilities/[^/]+/[^/]+/|^src/features/[^/]+/[^/]+/',
    '--output-type',
    'dot',
  ])

const enSvg = (dot) =>
  spawnSync('dot', ['-Tsvg'], { input: dot, encoding: 'utf8' })
    .stdout.replace(PROLOGUE_AVANT_LE_SVG, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((ligne) => ligne.trim() !== '')
    .map((ligne) => ligne.trimStart())
    .join('\n')

const diagrammeDeLaBase = () => {
  const { DISABLE_ERD, ...environnement } = process.env
  spawnSync('node_modules/.bin/prisma', ['generate', '--generator', 'erd'], {
    env: environnement,
    stdio: 'ignore',
  })
  return lire('prisma/ERD.md')
}

const pageDeLaBase = () => ({
  slug: 'architecture/base-de-donnees',
  contenu: page({
    titre: 'Base de données',
    frontmatter: 'tableOfContents: false',
    corps: [
      'Tables et relations du schéma Prisma. La molette zoome à l’endroit du pointeur, un glisser déplace le diagramme.',
      '',
      '<div class="schema-de-la-base">',
      '',
      diagrammeDeLaBase(),
      '',
      '</div>',
      '',
    ].join('\n'),
  }),
})

const lienVersLesSpecifications = (feature) =>
  specifications.some(({ slug }) => slug.split('/')[1] === feature)
    ? ` [Spécifications de la feature](${url(premierePageDe(feature))}).`
    : ''

const pageDArchitecture = async (feature) => ({
  slug: `architecture/features/${feature}`,
  contenu: page({
    titre: feature,
    frontmatter: 'tableOfContents: false',
    corps: [
      `Imports entre les couches de la feature, regroupés par couche de la feature et de chacune de ses abilities.${lienVersLesSpecifications(feature)}`,
      '',
      '<div class="graphe-des-imports">',
      enSvg(await grapheDeLaFeature(feature)),
      '</div>',
      '',
    ].join('\n'),
  }),
})

const cellule = (valeur) => `\`${valeur.replaceAll('|', '\\|')}\``

const tableau = (titres, lignes) =>
  [
    `| ${titres.join(' | ')} |`,
    `| ${titres.map(() => '---').join(' | ')} |`,
    ...lignes.map((ligne) => `| ${ligne.join(' | ')} |`),
  ].join('\n')

const tableParCible = (titre, table) =>
  [
    `## ${titre}`,
    '',
    tableau(
      ['Cible', 'Admise dans'],
      Object.entries(table).map(([cible, origines]) => [
        cellule(cible),
        origines.map(cellule).join('<br>'),
      ]),
    ),
    '',
  ].join('\n')

const tableParOrigine = (titre, table) =>
  [
    `## ${titre}`,
    '',
    tableau(
      ['Origine', 'Peut importer'],
      Object.entries(table).map(([origine, cibles]) => [
        cellule(origine),
        cibles.map(cellule).join('<br>'),
      ]),
    ),
    '',
  ].join('\n')

const tableJson = (nom) => JSON.parse(lire(`.dependency-cruiser/${nom}.json`))

const pageDesImportsAdmis = () => {
  const app = tableJson('app')
  const global = tableJson('global')
  return {
    slug: 'architecture/imports-admis',
    contenu: page({
      titre: 'Imports admis',
      corps: [
        'Chaque règle de dependency-cruiser part du plus restrictif ; les imports admis en plus sont des données, écrites par cible. Elles viennent des fichiers `.dependency-cruiser/*.json`.',
        '',
        tableParCible('Couches des features', tableJson('couches')),
        tableParCible('Routes', app.routes),
        tableParCible('Server actions', app['server-actions']),
        tableParCible('Libraries', tableJson('libraries')),
        tableParCible('Configuration', tableJson('configuration')),
        tableParCible('Jobs', tableJson('jobs')),
        tableParCible('CLI', tableJson('cli')),
        tableParOrigine(
          'Confinement des paquets sensibles',
          tableJson('confinement'),
        ),
        ...Object.entries(global).map(([nom, table]) =>
          tableParOrigine(`Règles globales : ${nom}`, table),
        ),
      ].join('\n'),
    }),
  }
}

const featuresAvecGraphe = sousDossiers(FEATURES)

const premierePageDe = (feature) =>
  specifications.find(({ slug }) => slug.split('/')[1] === feature).slug

const pageDesSpecifications = () => ({
  slug: 'specifications',
  contenu: page({
    titre: 'Spécifications exécutables',
    corps: [
      'Chaque ability est décrite par un scénario Gherkin, joué par Cucumber : ces spécifications font foi.',
      '',
      ...[...new Set(specifications.map(({ slug }) => slug.split('/')[1]))].map(
        (feature) => `- [${feature}](${url(premierePageDe(feature))})`,
      ),
      '',
    ].join('\n'),
  }),
})

const pageDeLArchitecture = () => ({
  slug: 'architecture',
  contenu: page({
    titre: 'Architecture',
    corps: [
      'Les imports entre zones sont vérifiés par dependency-cruiser à chaque PR.',
      '',
      `- [Imports admis](${url('architecture/imports-admis')}) : les tables d'exceptions, par cible.`,
      `- [Rapport de dependency-cruiser](${url('annexes/imports')}index.html) : les imports refusés au moment de la publication.`,
      `- [Base de données](${url('architecture/base-de-donnees')}) : les tables et relations du schéma Prisma.`,
      `- [Licences des dépendances](${url('architecture/licences')}) : les licences des paquets de production.`,
      ...pagesFacultatives.map(
        ({ slug, titre, description }) =>
          `- [${titre}](${url(slug)}) : ${description}.`,
      ),
      '',
      '## Graphes par feature',
      '',
      ...featuresAvecGraphe.map(
        (feature) =>
          `- [${feature}](${url(`architecture/features/${feature}`)})`,
      ),
      '',
    ].join('\n'),
  }),
})

const licencesDeProduction = () =>
  JSON.parse(
    spawnSync('pnpm', ['--silent', 'licenses', 'list', '--prod', '--json'], {
      encoding: 'utf8',
      maxBuffer: SORTIE_MAXIMALE_D_UNE_COMMANDE_EN_MIO * OCTETS_PAR_MIO,
    }).stdout,
  )

const pageDesLicences = () => ({
  slug: 'architecture/licences',
  contenu: page({
    titre: 'Licences des dépendances',
    frontmatter: 'tableOfContents: false',
    corps: [
      'Licences des paquets installés en production, déclarées par chacun dans son `package.json`, regroupées par licence.',
      '',
      tableau(
        ['Licence', 'Paquets', 'Liste'],
        Object.entries(licencesDeProduction())
          .sort(([, a], [, b]) => b.length - a.length)
          .map(([licence, paquets]) => [
            cellule(licence),
            String(paquets.length),
            paquets
              .map(({ name }) => name)
              .sort()
              .join(', '),
          ]),
      ),
      '',
    ].join('\n'),
  }),
})

const sortieDe = (commande, arguments_, options = {}) => {
  const { status, stdout, stderr } = spawnSync(commande, arguments_, {
    encoding: 'utf8',
    maxBuffer: SORTIE_MAXIMALE_D_UNE_COMMANDE_EN_MIO * OCTETS_PAR_MIO,
    ...options,
  })
  if (status !== 0) {
    throw new Error(`${commande} ${arguments_.join(' ')} : ${stderr}`)
  }
  return stdout
}

const disponible = (commande) =>
  spawnSync(commande, ['--version'], { stdio: 'ignore' }).status === 0

const RESSOURCE = /^(data\.)?(scaleway|random|sentry)_/

const grapheBrutDeLInfrastructure = async () => {
  const copie = await mkdtemp(join(tmpdir(), 'infrastructure-'))
  await Promise.all(
    readdirSync(INFRASTRUCTURE)
      .filter((fichier) => FICHIER_DE_L_INFRASTRUCTURE.test(fichier))
      .map((fichier) =>
        cp(join(INFRASTRUCTURE, fichier), join(copie, fichier)),
      ),
  )
  await writeFile(
    join(copie, 'backend_override.tf'),
    'terraform {\n  backend "local" {}\n}\n',
  )
  sortieDe('tofu', ['init', '-input=false', '-no-color'], { cwd: copie })
  const graphe = sortieDe('tofu', ['graph'], { cwd: copie })
  await rm(copie, { recursive: true, force: true })
  return graphe
}

const NOEUD = /^\s*"((?:[^"\\]|\\.)*)" \[label = "((?:[^"\\]|\\.)*)"/gm

const ARETE = /^\s*"((?:[^"\\]|\\.)*)" -> "((?:[^"\\]|\\.)*)"/gm

const ressourcesAtteintes = (successeurs, libelles, depart) => {
  const parcourir = (aVisiter, vus, atteintes) => {
    const [noeud, ...reste] = aVisiter
    if (noeud === undefined) {
      return atteintes
    }
    const suivants = (successeurs.get(noeud) ?? []).filter(
      (suivant) => !(vus.has(suivant) || suivant.includes('provider[')),
    )
    const nouveauxVus = new Set([...vus, ...suivants])
    const ressources = suivants.filter((suivant) =>
      RESSOURCE.test(libelles.get(suivant) ?? ''),
    )
    const intermediaires = suivants.filter(
      (suivant) => !RESSOURCE.test(libelles.get(suivant) ?? ''),
    )
    return parcourir([...reste, ...intermediaires], nouveauxVus, [
      ...atteintes,
      ...ressources,
    ])
  }
  return parcourir([depart], new Set([depart]), [])
}

const grapheDesRessources = (dot) => {
  const libelles = new Map(
    [...dot.matchAll(NOEUD)].map(([, noeud, libelle]) => [noeud, libelle]),
  )
  const successeurs = new Map(
    [...Map.groupBy([...dot.matchAll(ARETE)], ([, depuis]) => depuis)].map(
      ([depuis, aretes]) => [depuis, aretes.map(([, , vers]) => vers)],
    ),
  )
  const ressources = [...libelles.keys()].filter((noeud) =>
    RESSOURCE.test(libelles.get(noeud)),
  )
  return [
    'digraph {',
    '  node [shape=box, style="rounded,filled", fontname="sans-serif"]',
    ...ressources.map(
      (noeud) =>
        `  "${libelles.get(noeud)}" [fillcolor="${libelles.get(noeud).startsWith('data.') ? '#cbd5e1' : '#e0e7ff'}"]`,
    ),
    ...ressources.flatMap((noeud) =>
      ressourcesAtteintes(successeurs, libelles, noeud).map(
        (atteinte) =>
          `  "${libelles.get(noeud)}" -> "${libelles.get(atteinte)}"`,
      ),
    ),
    '}',
  ].join('\n')
}

const tablesDeLInfrastructure = () =>
  sortieDe('terraform-docs', [
    'markdown',
    'table',
    '--anchor=false',
    INFRASTRUCTURE,
  ])

const pageDeLInfrastructure = async () => ({
  slug: 'architecture/infrastructure',
  titre: 'Infrastructure',
  description: 'les ressources Scaleway déclarées en OpenTofu',
  contenu: page({
    titre: 'Infrastructure',
    frontmatter: 'tableOfContents: false',
    corps: [
      'Ressources Scaleway déclarées en OpenTofu. Une flèche va d’une ressource à celle dont elle dépend ; en gris, les ressources existantes lues sans être gérées ici.',
      '',
      '<div class="graphe-de-l-infrastructure">',
      enSvg(grapheDesRessources(await grapheBrutDeLInfrastructure())),
      '</div>',
      '',
      tablesDeLInfrastructure(),
    ].join('\n'),
  }),
})

const ALERTES_SENTRY = `${INFRASTRUCTURE}/alertes-sentry.json`

const SENTRY = 'https://sentry.incubateur.anct.gouv.fr'

const PERIODES = {
  '1m': '1 minute',
  '5m': '5 minutes',
  '15m': '15 minutes',
  '1h': '1 heure',
  '1d': '1 jour',
  '1w': '1 semaine',
  '30d': '30 jours',
}

const DECLENCHEURS = {
  nouvelle: () => 'une erreur apparaît pour la première fois',
  regression: () => 'une erreur marquée résolue réapparaît',
  frequence: ({ occurrences, periode }) =>
    `une même erreur survient plus de ${occurrences} fois en ${PERIODES[periode]}`,
}

const declenchement = (declencheurs) =>
  declencheurs
    .map(({ type, ...parametres }) => DECLENCHEURS[type](parametres))
    .join(', ou ')

const espacement = (minutes) =>
  minutes % 60 === 0 ? `${minutes / 60} h` : `${minutes} min`

const pageDesAlertes = () => {
  const { equipe, environnement, alertes } = JSON.parse(lire(ALERTES_SENTRY))
  return {
    slug: 'exploitation/alertes',
    contenu: page({
      titre: 'Alertes',
      frontmatter: 'tableOfContents: false',
      corps: [
        `Les alertes de Sentry sur l’environnement \`${environnement}\`, la production. Elles sont déclarées dans [\`${ALERTES_SENTRY}\`](${DEPOT}${ALERTES_SENTRY}), appliquées par OpenTofu à chaque release, et cette page est générée à partir du même fichier.`,
        '',
        '## Les recevoir',
        '',
        `Chaque alerte envoie un e-mail aux membres de l’équipe Sentry \`${equipe}\`. Pour la rejoindre : [Settings, Teams](${SENTRY}/settings/sentry/teams/), puis **Request Access** en face de \`${equipe}\` : l’organisation de l’incubateur fait valider chaque arrivée par un administrateur de l’équipe ou de l’organisation. Pour ne plus rien recevoir, quitter l’équipe depuis la même page.`,
        '',
        '## Alertes déclarées',
        '',
        tableau(
          ['Alerte', 'But', 'Se déclenche quand', 'Au plus, par erreur'],
          Object.values(alertes).map(
            ({ nom, but, declencheurs, frequence_minutes }) => [
              nom,
              but,
              declenchement(declencheurs),
              `une fois toutes les ${espacement(frequence_minutes)}`,
            ],
          ),
        ),
        '',
        '## Ajouter ou modifier une alerte',
        '',
        `Modifier [\`${ALERTES_SENTRY}\`](${DEPOT}${ALERTES_SENTRY}) dans une PR. Le plan de la release montre l’alerte créée, modifiée ou supprimée, et l’applique après son approbation. Une alerte déclarée ici et modifiée à la main dans Sentry reprend sa déclaration à la release suivante ; une alerte créée à la main n’est pas gérée et n’apparaît pas ici.`,
        '',
      ].join('\n'),
    }),
  }
}

const PAQUET = /node_modules\/((?:@[^/]+\/)?[^/]+)\/(?!.*node_modules\/)/

const DOSSIER_DE_SRC =
  /^\[project\]\/src\/((?:features|libraries)\/[^/]+|[^/]+)/

const contributeur = (source) =>
  source.match(PAQUET)?.[1] ??
  (source.match(DOSSIER_DE_SRC)?.[1]
    ? `src/${source.match(DOSSIER_DE_SRC)[1]}`
    : 'autre')

const EST_UN_MORCEAU_CLIENT = /"type":"part".*\[client-fs\].*\.(js|css)"/

const morceauxClients = async () => {
  const analyse = spawn(
    'pnpm',
    ['--silent', 'with-env', 'next', 'analyze', 'export'],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  )
  const fin = new Promise((resolve) => analyse.on('close', resolve))
  const morceaux = await Readable.from(
    createInterface({ input: analyse.stdout }),
  )
    .filter((ligne) => EST_UN_MORCEAU_CLIENT.test(ligne))
    .map((ligne) => JSON.parse(ligne))
    .toArray()
  if ((await fin) !== 0) {
    throw new Error('next analyze export a échoué')
  }
  return [
    ...new Map(
      morceaux.map(({ route, filename, source_path, size }) => [
        `${route}|${filename}|${source_path}`,
        { route, contributeur: contributeur(source_path), taille: size },
      ]),
    ).values(),
  ]
}

const CONTRIBUTEURS_AFFICHES = 3

const contributeursParRoute = (morceaux) =>
  Object.groupBy(morceaux, ({ route }) => route)

const plusGrosContributeurs = (morceaux) =>
  Object.entries(
    Object.groupBy(morceaux ?? [], ({ contributeur }) => contributeur),
  )
    .map(([nom, parts]) => ({
      nom,
      taille: parts.reduce((total, { taille }) => total + taille, 0),
    }))
    .sort((a, b) => b.taille - a.taille)
    .slice(0, CONTRIBUTEURS_AFFICHES)

const enKo = (octets) =>
  `${Math.round(octets / OCTETS_PAR_KIO).toLocaleString('fr-FR')} Ko`

const pageDesBundles = async () => {
  const resumes = JSON.parse(
    lire(`${ANALYSE_DES_BUNDLES}/data/route-summaries.json`),
  )
    .filter(({ client }) => client.size > 0)
    .sort((a, b) => b.client.compressed_size - a.client.compressed_size)
  const parRoute = contributeursParRoute(await morceauxClients())
  return {
    slug: 'architecture/bundles',
    titre: 'Bundles',
    description: 'ce que chaque page envoie au navigateur',
    contenu: page({
      titre: 'Bundles',
      frontmatter: 'tableOfContents: false',
      corps: [
        'Ce que chaque page envoie au navigateur, d’après `next analyze` au moment de la publication : poids total brut et compressé, et les trois plus gros contributeurs JavaScript et CSS (paquets npm, features et libraries de la Coop), en taille brute. L’interface complète, avec la chaîne d’imports de chaque module, s’ouvre en local avec `pnpm next analyze`.',
        '',
        tableau(
          [
            'Route',
            'Client compressé',
            'Client brut',
            'Plus gros contributeurs',
          ],
          resumes.map(({ route, client }) => [
            cellule(route),
            enKo(client.compressed_size),
            enKo(client.size),
            plusGrosContributeurs(parRoute[route])
              .map(({ nom, taille }) => `${cellule(nom)} (${enKo(taille)})`)
              .join(', '),
          ]),
        ),
        '',
      ].join('\n'),
    }),
  }
}

const pagesFacultatives = [
  ...(disponible('tofu') && disponible('terraform-docs')
    ? [await pageDeLInfrastructure()]
    : []),
  ...(existsSync(`${ANALYSE_DES_BUNDLES}/data/route-summaries.json`)
    ? [await pageDesBundles()]
    : []),
]

const RAPPORTS = [
  {
    nom: 'Imports',
    dossier: 'imports',
    description: 'Rapport HTML de dependency-cruiser',
    source: null,
  },
  {
    nom: 'Couverture',
    dossier: 'couverture',
    description:
      'Couverture agrégée des tests unitaires, d’intégration et Cucumber, fichier par fichier',
    source: 'coverage-total/rapport',
  },
  {
    nom: 'Storybook',
    dossier: 'storybook',
    description: 'Les composants de l’interface et leurs états',
    source: 'storybook-static',
  },
  {
    nom: 'Stories',
    dossier: 'stories',
    description:
      'Exécution de chaque story dans un navigateur : affichage, interactions et accessibilité',
    source: 'rapport-stories',
  },
]

const rapportsDisponibles = RAPPORTS.filter(
  ({ source }) => source === null || existsSync(source),
)

const pageDesRapports = () => ({
  slug: 'rapports',
  contenu: page({
    titre: 'Rapports',
    corps: [
      'Rapports produits par l’outillage du dépôt lors de la publication.',
      '',
      ...rapportsDisponibles.map(
        ({ nom, dossier, description }) =>
          `- [${nom}](${url(`annexes/${dossier}`)}index.html) : ${description}.`,
      ),
      '',
    ].join('\n'),
  }),
})

const pageDAccueil = () => ({
  slug: 'index',
  contenu: [
    '---',
    'title: "La Coop de la médiation numérique"',
    'description: "Documentation générée du dépôt"',
    'template: splash',
    'hero:',
    '  tagline: "Décisions, spécifications exécutables, architecture et rapports, générés à chaque fusion sur main."',
    '  actions:',
    '    - text: "Décisions"',
    `      link: "${url('decisions')}"`,
    '      icon: right-arrow',
    '    - text: "Spécifications"',
    `      link: "${url('specifications')}"`,
    '      variant: minimal',
    '    - text: "Architecture"',
    `      link: "${url('architecture')}"`,
    '      variant: minimal',
    '    - text: "Rapports"',
    `      link: "${url('rapports')}"`,
    '      variant: minimal',
    '---',
    '',
  ].join('\n'),
})

const fichierDeLaPage = (slug) =>
  slug === 'index' ? `${CONTENU}/index.md` : `${CONTENU}/${slug}.md`

const fichierDIndex = (slug) =>
  ['decisions', 'architecture', 'specifications'].includes(slug) ||
  (slug.startsWith('specifications/') && slug.split('/').length === 2)
    ? `${CONTENU}/${slug}/index.md`
    : fichierDeLaPage(slug)

const ecrirePage = async ({ slug, contenu }) => {
  const fichier = fichierDIndex(slug)
  await mkdir(dirname(fichier), { recursive: true })
  await writeFile(fichier, contenu)
}

const rapportDesImports = () =>
  spawnSync('pnpm', ['--silent', 'lint:imports', '--output-type', 'err-html'], {
    encoding: 'utf8',
    maxBuffer: SORTIE_MAXIMALE_D_UNE_GENERATION_EN_MIO * OCTETS_PAR_MIO,
  }).stdout

await Promise.all([
  rm(CONTENU, { recursive: true, force: true }),
  rm(ANNEXES, { recursive: true, force: true }),
])

await mkdir(`${ANNEXES}/imports`, { recursive: true })

await cp('docs/content.config.mjs', 'docs/site/src/content.config.mjs')

const pages = [
  pageDAccueil(),
  ...pagesDuDepot.map(pageDuDepot),
  pageDesSpecifications(),
  pageDeLArchitecture(),
  pageDesImportsAdmis(),
  pageDeLaBase(),
  pageDesLicences(),
  pageDesAlertes(),
  ...pagesFacultatives,
  ...(await Promise.all(featuresAvecGraphe.map(pageDArchitecture))),
  pageDesRapports(),
]

await Promise.all([
  ...pages.map(ecrirePage),
  writeFile(`${ANNEXES}/imports/index.html`, rapportDesImports()),
  ...rapportsDisponibles
    .filter(({ source }) => source !== null)
    .map(({ source, dossier }) =>
      cp(source, `${ANNEXES}/${dossier}`, { recursive: true }),
    ),
])

process.stdout.write(
  `${pages.length} pages, rapports : ${rapportsDisponibles.map(({ nom }) => nom).join(', ')}\n`,
)
