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

## Decision Drivers

- La quarantaine de 15 jours avant toute installation, conservée telle
  quelle.
- Des montées proposées sans intervention, qui passent toute la CI.
- Les empreintes des actions et des images tenues à jour avec leur version.
- Une seule configuration, relue comme le reste du code.
- Le moins de droits possible pour un tiers, et rien à exploiter en plus.

## Considered Options

- Renovate hébergé
- Dependabot seul
- Renovate auto-hébergé par une GitHub Action avec une application propre

## Decision Outcome

Option retenue : « Renovate hébergé », parce qu'il apporte l'épinglage, le
tableau de bord et la configuration unique sans rien à exploiter, pour un coût
en droits que la protection de la branche principale encadre. Renovate
remplace Dependabot pour les montées de version ; les alertes de sécurité de
Dependabot restent actives, comme second détecteur.

### Renovate propose chaque semaine, après la même quarantaine que pnpm

Renovate suit les paquets npm, les actions GitHub, les images Docker des
Dockerfile, de Compose et des services de la CI, et les fournisseurs
OpenTofu. Il passe le samedi avant 8 h, heure de Paris : les PR attendent la
semaine sans gêner le travail en cours.

Il écarte toute version publiée depuis moins de 15 jours, comme pnpm, qui la
refuserait de toute façon. Les paquets que pnpm exclut de la quarantaine, les
bibliothèques de l'ANCT publiées avec attestation de provenance, en sont
exclus chez Renovate aussi.

Une faille connue, signalée par la base OSV, ouvre une PR sans attendre ni la
quarantaine ni le samedi. pnpm refuse pourtant la version corrigée tant
qu'elle a moins de 15 jours : la PR ajoute alors son exclusion par version
exacte, selon la règle de l'ADR-017.

### Mineures regroupées, majeures séparées, paquets liés ensemble

Les montées mineures et correctives arrivent dans une seule PR par semaine.
Chaque montée majeure a sa propre PR, qui se relit avec ses notes de
version. Le lockfile est régénéré chaque semaine, pour les dépendances
transitives que rien d'autre ne fait monter.

Les paquets qui doivent garder la même version montent ensemble, dans une
seule PR : Prisma et ses modules, Storybook et ses modules, React avec React
DOM et leurs types, Vitest et sa couverture, les SDK Sentry, commitlint,
Tiptap, Astro et Starlight.

Deux montées se décident à la main. Une version majeure de Node.js attend
une approbation dans le tableau de bord, puis monte d'un bloc : version
requise par l'application, image Docker et types de Node. La version
d'OpenTofu n'est pas suivie : Renovate la comparerait aux versions de
Terraform. Les images PostgreSQL construites par le dépôt ne sont pas suivies
non plus : Renovate suit leur image de base.

### Les actions et les images épinglées par empreinte

Chaque action GitHub et chaque image Docker est référencée par l'empreinte
exacte de sa version, suivie de la version en annotation, seul commentaire
admis dans la configuration. Renovate pose l'empreinte des références qui
n'en ont pas, et monte ensuite l'empreinte et l'annotation ensemble. Une
étiquette déplacée par qui contrôle le dépôt d'une action ou d'une image n'a
plus d'effet.

### Les PR de Renovate passent toute la CI et se fusionnent comme les autres

Les branches de Renovate déclenchent la CI, comme les branches préfixées.
Renovate pousse avec son application, pas avec le jeton des workflows : la
CI tourne donc avec ses secrets, contrairement aux PR de Dependabot. Ses
messages de commit et ses titres de PR suivent les Commits Conventionnels,
que la CI vérifie.

Une PR de Renovate se relit et se fusionne comme les autres, par squash,
une fois la CI au vert. Il n'y a pas de fusion automatique.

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

### Des commits signés par GitHub

La branche principale exige des commits signés et un historique linéaire.
La fusion par squash crée un nouveau commit, que GitHub signe lui-même : la
signature des commits de la branche de Renovate ne conditionne pas la
fusion.

Installé comme application GitHub, Renovate crée ses commits par l'API de
GitHub plutôt qu'avec git. GitHub signe ces commits au nom de l'application
et les affiche comme vérifiés. Les branches de Renovate peuvent donc exiger
des commits signés, comme les branches préfixées.

### Consequences

- Good, because les montées arrivent sans intervention, chaque semaine, dans
  des PR qui passent toute la CI.
- Good, because les empreintes des actions et des images se tiennent à jour
  avec leur version, sans travail à la main.
- Good, because le tableau de bord des dépendances montre ce qui attend : la
  quarantaine, une approbation, une PR ouverte.
- Good, because une seule configuration remplace celle de Dependabot, par
  écosystème.
- Bad, because une application tierce a l'écriture sur le contenu et les
  workflows du dépôt, et voit son code.
- Bad, because la CI tourne avec ses secrets sur du code poussé par cette
  application, avant toute relecture.
- Bad, because un correctif de sécurité attend toujours la fin de la
  quarantaine de pnpm, sauf exclusion de sa version exacte.
- Bad, because les versions de Node.js et d'OpenTofu restent à monter à la
  main.
- Neutral, because les alertes de Dependabot restent actives à côté de
  celles de la base OSV.

### Confirmation

Le validateur de configuration de Renovate vérifie la configuration. Le
tableau de bord des dépendances, une issue du dépôt, montre chaque semaine ce
que Renovate a vu. GitHub affiche les commits de ses branches comme vérifiés.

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
- [Guide de contribution](../../CONTRIBUTING.md) : branches qui déclenchent la
  CI et place de Renovate dans les montées.

### Références

- [ADR-017 : Chaîne d'approvisionnement des dépendances](./0017-chaine-d-approvisionnement.md)
- [Renovate](https://docs.renovatebot.com/)
- [Droits de l'application Renovate de Mend](https://docs.renovatebot.com/security-and-permissions/)
- [Option platformCommit de Renovate](https://docs.renovatebot.com/configuration-options/#platformcommit)
- [Signature des commits par les applications GitHub](https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification#signature-verification-for-bots)
- [Secrets des workflows déclenchés par Dependabot](https://docs.github.com/en/code-security/dependabot/troubleshooting-dependabot/troubleshooting-dependabot-on-github-actions)

### Historique

- 2026-12-01, Marc Gavanier : rédaction initiale de l'ADR.
