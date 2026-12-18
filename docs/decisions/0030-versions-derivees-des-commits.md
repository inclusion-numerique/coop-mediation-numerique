---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Une version dérivée des commits, sans commit de release

## Context and Problem Statement

Chaque fusion dans la branche principale déploie dev puis la production
([ADR-015](./0015-ci-github-actions-et-opentofu.md)). Rien ne nommait ce qui
était déployé : une erreur remontée par la télémétrie
([ADR-011](./0011-telemetrie-par-la-configuration.md)) se rattachait à un
commit, et personne ne pouvait dire, sans lire l'historique, quelle version
tournait en production ni ce qu'elle apportait.

La branche principale est protégée : on n'y écrit que par une pull request
fusionnée par la file d'attente, avec des commits signés. Un commit de release
écrit par la CI devrait contourner cette protection, ou passer par une
application GitHub qui signe à sa place.

## Decision Drivers

- Personne ne choisit ni n'écrit un numéro de version.
- Aucune écriture sur la branche principale en dehors des pull requests.
- Aucun secret de plus dans la CI.
- Le même nom de version dans la télémétrie, l'application et GitHub.

## Considered Options

- Un tag et une release GitHub, sans commit (option retenue)
- Un commit de release signé par une application GitHub

## Decision Outcome

Option retenue : « Un tag et une release GitHub, sans commit », parce qu'elle
donne un numéro à chaque déploiement sans toucher à la protection de la branche
principale.

### La version se déduit des commits

Les titres des pull requests suivent les Commits Conventionnels, et la fusion
en fait le message du commit. semantic-release lit ces messages depuis la
dernière version et en déduit la suivante : une nouveauté donne une version
mineure, une correction ou une amélioration de performance une version
corrective, un changement cassant une version majeure. Les autres types
(maintenance, CI, documentation, tests…) ne produisent pas de version.

### Un tag et une release, rien dans le dépôt

La version existe sous la forme d'un tag `vX.Y.Z` posé sur le commit fusionné
et d'une release GitHub dont les notes sont générées à partir des commits. Le
dépôt ne porte ni journal des modifications ni numéro de version : GitHub les
tient. Le jeton éphémère du workflow suffit à créer le tag et la release, car
les règles du dépôt ne protègent que les branches.

### Toute fusion déploie toujours

Le déploiement ne dépend pas d'une nouvelle version : une fusion sans version
déploie comme avant. Le déploiement part du tag quand il y en a un, sinon du
commit fusionné. L'application porte alors le nom que donne git à ce commit
par rapport au dernier tag, par exemple `v1.2.0-3-gabc1234` : la version de
base, le nombre de commits depuis, et le commit.

### Le nom de la version suit le déploiement

Le nom est fixé à la construction de l'image. La télémétrie en fait le nom de
la release à laquelle elle rattache les erreurs et les fichiers de
correspondance du code source. La route de santé de l'application le rend, et
la vérification qui suit chaque déploiement l'affiche. Une preview porte le
commit de sa branche.

### Consequences

- Good, because chaque déploiement a un nom, le même partout.
- Good, because une release GitHub dit ce que chaque version apporte, sans
  rédaction.
- Good, because la branche principale reste écrite par les seules pull
  requests, sans application GitHub ni clé à conserver.
- Bad, because un titre de pull request mal typé donne un mauvais numéro : la
  vérification des titres en limite le risque, sans juger du type choisi.
- Bad, because le dépôt ne porte pas sa version : elle ne se lit que dans ses
  tags et sur GitHub.
- Bad, because un échec de la release bloque le déploiement, comme un échec de
  construction.
- Neutral, because ce workflow ne tourne qu'après la fusion : il ne s'éprouve
  qu'à ce moment.

### Confirmation

Chaque run de la release affiche dans son résumé la version déployée, et la
vérification qui suit le déploiement lit la même sur la route de santé.

## Pros and Cons of the Options

### Un commit de release signé par une application GitHub

Une application GitHub propre au dépôt écrit un journal des modifications et
le numéro de version dans un commit, signé par l'API de GitHub. Le dépôt porte
alors son historique de versions, lisible sans GitHub. Mais c'est une
application à créer et une clé à garder, une exception à la protection de la
branche principale, et un commit qui n'est passé par aucune pull request. Rien
dans le dépôt ne lit ce numéro, qui n'est pas publié comme un paquet.

## More Information

### Où trouver le détail

- [Workflow de release et de déploiement](../../.github/workflows/release.yml)
- [Configuration de semantic-release](../../release.config.mjs)

### Références

- [ADR-011 : Télémétrie isolée dans la configuration](./0011-telemetrie-par-la-configuration.md)
- [ADR-015 : CI GitHub Actions et OpenTofu](./0015-ci-github-actions-et-opentofu.md)
- [semantic-release](https://semantic-release.gitbook.io/)
- [Commits Conventionnels](https://www.conventionalcommits.org/fr/v1.0.0/)
- [git describe](https://git-scm.com/docs/git-describe)

### Historique

- 2026-12-18, Marc Gavanier : rédaction initiale de l'ADR.
