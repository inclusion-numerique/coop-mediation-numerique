---
status: "accepted"
date: 2026-12-01
decision-makers:
  - Marc Gavanier
---

# Renovate hébergé propose les montées de dépendances

## Context and Problem Statement

La chaîne d'approvisionnement des dépendances
([ADR-017](./0017-chaine-d-approvisionnement.md)) laissait à Dependabot la
détection : il ouvrait des PR de mise à jour que personne ne fusionnait, et
chaque montée passait par une PR créée à la main. Les montées se faisaient
donc par vagues, à la main, et prenaient du temps à chaque fois.

L'ADR-017 posait Renovate comme cible, pour trois manques de Dependabot :
l'épinglage des actions GitHub par empreinte, tenu à jour avec la version en
annotation ; un tableau de bord des dépendances ; une configuration unique
pour tous les écosystèmes. Les actions sont désormais épinglées par
empreinte, avec leur version en annotation : il reste à les tenir à jour.

Renovate s'utilise de deux façons : l'application hébergée par Mend,
installée sur le dépôt, ou un workflow du dépôt qui lance Renovate avec une
application GitHub propre à l'organisation. Dans les deux cas, un robot écrit
dans le dépôt : le coût en droits pèse sur le choix.

La recherche de secrets, enfin, ne tournait qu'au hook de pré-commit, qu'un
poste sans hook contourne.

## Decision Drivers

- La quarantaine de 15 jours avant toute installation, conservée telle
  quelle.
- Des montées proposées sans intervention, qui passent toute la CI.
- Les empreintes des actions et des images tenues à jour avec leur version.
- Une seule configuration, relue comme le reste du code.
- Le moins de droits possible pour un tiers, et rien à exploiter en plus.
- Des commits signés sur toutes les branches de travail, robot compris.

## Considered Options

- Renovate hébergé
- Dependabot seul
- Renovate auto-hébergé par une GitHub Action avec une application propre

## Decision Outcome

Option retenue : « Renovate hébergé », parce qu'il apporte l'épinglage, le
tableau de bord et la configuration unique sans rien à exploiter, pour un coût
en droits que la protection de la branche principale encadre. Renovate
remplace Dependabot pour les montées de version et pour les PR de sécurité ;
les alertes de sécurité de Dependabot restent actives, comme second
détecteur. La recherche de secrets passe aussi en CI.

### Renovate propose chaque semaine, après la même quarantaine que pnpm

Renovate suit les paquets npm, les actions GitHub, les images Docker des
Dockerfile, de Compose et des services de la CI, les fournisseurs OpenTofu
et la version d'OpenTofu. Il passe le samedi avant 8 h, heure de Paris : les
PR attendent la semaine sans gêner le travail en cours.

Il écarte toute version publiée depuis moins de 15 jours, comme pnpm, qui la
refuserait de toute façon. Les paquets que pnpm exclut de la quarantaine, les
bibliothèques de l'ANCT publiées avec attestation de provenance, en sont
exclus chez Renovate aussi.

### Renovate ouvre aussi les PR de sécurité

Une faille connue, signalée par la base OSV, ouvre une PR sans attendre ni la
quarantaine ni le samedi. Les correctifs de sécurité de Dependabot sont
désactivés : deux robots ouvriraient deux PR pour la même faille. pnpm refuse
pourtant la version corrigée tant qu'elle a moins de 15 jours : la PR ajoute
alors son exclusion par version exacte, selon la règle de l'ADR-017.

### Node.js monte sans attendre, et un contrôle quotidien le vérifie

Ni la base OSV ni les alertes de Dependabot ne signalent à Renovate une faille
de Node.js lui-même, que l'application reçoit par son image Docker. Ses
versions mineures et correctives montent donc dans une PR à part, sans attendre
ni la quarantaine ni le samedi, qu'elles corrigent une faille ou non.

Un workflow compare chaque jour la version de l'image à la base de failles de
Node.js, avec l'outil du projet Node.js, is-my-node-vulnerable. Il échoue si la
version est vulnérable ou en fin de vie : il rattrape une PR de Renovate
absente, bloquée ou oubliée. Cette base suit les avis avec un retard qui a
atteint 16 jours : le contrôle complète Renovate, il ne le remplace pas.

### Mineures regroupées, majeures séparées, paquets liés ensemble

Les montées mineures et correctives arrivent dans une seule PR par semaine.
Chaque montée majeure a sa propre PR, qui se relit avec ses notes de
version. Le lockfile est régénéré chaque semaine, pour les dépendances
transitives que rien d'autre ne fait monter.

Les paquets qui doivent garder la même version montent ensemble, dans une
seule PR : Prisma et ses modules, Storybook et ses modules, React avec React
DOM et leurs types, Vitest et sa couverture, les SDK Sentry, commitlint,
Tiptap, Astro et Starlight. La contrainte de version d'OpenTofu de
l'infrastructure et la version installée en CI montent ensemble, comparées
aux versions publiées par OpenTofu et non à celles de Terraform.

Une version majeure de Node.js attend une approbation dans le tableau de
bord, puis monte d'un bloc : version requise par l'application, image Docker
et types de Node. Les images PostgreSQL construites par le dépôt ne sont pas
suivies : Renovate suit leur image de base.

### Les actions et les images épinglées par empreinte

Chaque action GitHub et chaque image Docker est référencée par l'empreinte
exacte de sa version, suivie de la version en annotation, seul commentaire
admis dans la configuration. Renovate pose l'empreinte des références qui
n'en ont pas, et monte ensuite l'empreinte et l'annotation ensemble. Une
étiquette déplacée par qui contrôle le dépôt d'une action ou d'une image n'a
plus d'effet.

### Les PR de Renovate se relisent et se fusionnent comme les autres

Les branches de Renovate déclenchent la CI, comme les branches préfixées.
Renovate pousse avec son application, pas avec le jeton des workflows : la
CI tourne donc en entier, avec ses secrets. Ses messages de commit et ses
titres de PR suivent les Commits Conventionnels, que la CI vérifie.

Une PR de Renovate se relit, puis se fusionne par squash comme toute autre
PR, une fois la CI au vert. Il n'y a pas de fusion automatique. Cette règle
remplace celle de l'ADR-017, qui faisait refaire chaque montée à la main :
les PR de Dependabot ne passaient pas la CI faute de ses secrets, et leur
découpage ne se réglait pas. Celles de Renovate passent toute la CI, et leur
découpage est celui de sa configuration : les refaire n'apporterait rien,
alors que la relecture garde la décision humaine sur chaque montée.

### Le coût de l'application tierce

L'application de Mend demande, sur les dépôts où elle est installée :

- en lecture : les alertes de Dependabot, l'administration et les
  métadonnées ;
- en lecture et écriture : le contenu, les checks, les statuts de commit, les
  issues, les PR et les workflows.

Elle peut donc pousser du code sur des branches, y compris des workflows qui
tournent avec les secrets de la CI. Elle clone le dépôt sur les serveurs de
Mend le temps de chaque passage, sans le conserver.

Ce qui encadre ce droit : la branche principale n'accepte que des PR
fusionnées par squash, avec tous les checks au vert et aucun acteur exempté ;
chaque PR de Renovate se relit ; une version piégée passe par la quarantaine
avant d'atteindre une PR.

### Des commits signés sur toutes les branches, Renovate compris

L'application hébergée crée ses commits par l'API de GitHub, pas avec git.
GitHub les signe au nom de l'application et les affiche comme vérifiés : un
autre dépôt du même mainteneur, qui exige des commits signés sur les
branches de Renovate, le constate sur chacune de ses PR.

Le dépôt applique donc les mêmes règles à toutes les branches de travail :

- seules la branche principale et les branches aux préfixes autorisés,
  celles de Renovate comprises, peuvent être créées ;
- les branches de travail exigent des commits signés et un historique
  linéaire ;
- la branche principale exige en plus la fusion par squash et tous les
  checks au vert. GitHub signe lui-même le commit de squash.

### Les secrets cherchés aussi en CI

En plus du hook de pré-commit et de la protection de GitHub contre le push
de secrets, la CI lance gitleaks sur les commits que chaque branche ajoute à
la branche principale. Un garde-fou fait échouer le job quand aucun commit
n'a été lu, pour qu'un scan vide ne passe pas pour un scan propre. Un poste
sans hook ne fait plus entrer de secret sans que la CI le voie.

Le scan de tout l'historique est écarté : il relève 40 faux positifs connus
de l'historique, qu'il faudrait tenir dans une liste d'exceptions à chaque
scan, pour des commits déjà publiés.

### Consequences

- Good, because les montées arrivent sans intervention, chaque semaine, dans
  des PR qui passent toute la CI et se fusionnent après relecture.
- Good, because les empreintes des actions et des images se tiennent à jour
  avec leur version, sans travail à la main.
- Good, because le tableau de bord des dépendances montre ce qui attend : la
  quarantaine, une approbation, une PR ouverte.
- Good, because une seule configuration remplace celle de Dependabot, par
  écosystème, et un seul robot ouvre les PR de sécurité.
- Good, because toutes les branches de travail, celles du robot comprises,
  n'admettent que des commits signés.
- Good, because un secret commité depuis un poste sans hook est vu par la CI.
- Bad, because une application tierce a l'écriture sur le contenu et les
  workflows du dépôt, et voit son code.
- Bad, because la CI tourne avec ses secrets sur du code poussé par cette
  application, avant toute relecture.
- Bad, because un correctif de sécurité attend toujours la fin de la
  quarantaine de pnpm, sauf exclusion de sa version exacte.
- Bad, because le scan de secrets en CI ne voit pas les secrets déjà dans
  l'historique.
- Bad, because une version de Node.js piégée ne serait pas arrêtée par la
  quarantaine, seulement par la CI et la relecture.
- Neutral, because les alertes de Dependabot restent actives à côté de
  celles de la base OSV.

### Confirmation

Le validateur de configuration de Renovate vérifie la configuration. Le
tableau de bord des dépendances, une issue du dépôt, montre chaque semaine ce
que Renovate a vu. Les règles du dépôt refusent un commit non signé et une
branche mal nommée. Le job de scan de secrets est un check de la CI.

## Pros and Cons of the Options

### Dependabot seul

Dependabot est intégré à GitHub et ne demande aucune application tierce. Il
monte une empreinte d'action déjà posée, mais n'en pose pas ; il n'a pas de
tableau de bord ; sa configuration se répète par écosystème. Ses PR tournent
sans les secrets de la CI, qui ne la passent donc pas en entier : c'est
pourquoi elles n'étaient pas fusionnées, et chaque montée était refaite à la
main.

### Renovate auto-hébergé par une GitHub Action avec une application propre

Un workflow planifié lance Renovate avec une application GitHub créée par
l'organisation. Les droits restent sous le contrôle de l'organisation et le
code ne quitte pas GitHub. En échange, il faut créer l'application et garder
sa clé privée dans les secrets du dépôt, où tout workflow peut la lire ;
monter Renovate lui-même ; payer ses minutes de CI ; et suivre ses échecs.
Les droits de l'application seraient les mêmes, puisque Renovate en a besoin
pour pousser ses branches et ses workflows. L'option reste ouverte si
l'organisation refuse l'application tierce.

## More Information

### Où trouver le détail

- [Configuration de Renovate](../../renovate.json) : écosystèmes suivis,
  planning, quarantaine et règles par paquet, chacune avec sa raison.
- [Configuration de pnpm](../../pnpm-workspace.yaml) : la quarantaine et ses
  exclusions, que Renovate reprend.
- [Guide de contribution](../../CONTRIBUTING.md) : branches autorisées, celles
  qui déclenchent la CI, fusion des PR et place de Renovate dans les montées.

### Références

- [ADR-017 : Chaîne d'approvisionnement des dépendances](./0017-chaine-d-approvisionnement.md)
- [Renovate](https://docs.renovatebot.com/)
- [Droits de l'application Renovate de Mend](https://docs.renovatebot.com/security-and-permissions/)
- [Option platformCommit de Renovate](https://docs.renovatebot.com/configuration-options/#platformcommit)
- [Signature des commits par les applications GitHub](https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification#signature-verification-for-bots)
- [Secrets des workflows déclenchés par Dependabot](https://docs.github.com/en/code-security/dependabot/troubleshooting-dependabot/troubleshooting-dependabot-on-github-actions)
- [gitleaks](https://github.com/gitleaks/gitleaks)

### Historique

- 2026-12-01, Marc Gavanier : rédaction initiale de l'ADR.
- 2026-12-16, Marc Gavanier : Node.js sort de la quarantaine, avec un contrôle
  quotidien de sa version.
