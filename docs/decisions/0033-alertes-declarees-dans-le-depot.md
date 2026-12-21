---
status: "accepted"
date: 2026-12-21
decision-makers:
  - Marc Gavanier
---

# Des alertes déclarées dans le dépôt, reçues par abonnement

## Context and Problem Statement

La télémétrie ([ADR-011](./0011-telemetrie-par-la-configuration.md)) remonte
les erreurs de la production dans le Sentry de l'incubateur, mais personne
n'était prévenu à temps. La seule règle d'alerte du projet était la règle par
défaut, créée à la main à l'ouverture du projet : un e-mail quand une même
erreur survient plus de dix fois dans la journée, quel que soit
l'environnement, envoyé à tous les membres de l'équipe propriétaire. Une
erreur nouvelle en production ne prévenait personne tant qu'elle restait
rare, et rien ne disait, sans ouvrir Sentry, quelles alertes existaient ni qui
les recevait.

## Decision Drivers

- Savoir, sans accès à Sentry, quelles alertes existent et ce qui les
  déclenche.
- Une documentation des alertes qui ne peut pas diverger des alertes réelles.
- Chaque personne choisit de recevoir les alertes ou non, sans demander à
  quelqu'un de modifier une règle.
- Une alerte se modifie comme le reste de l'infrastructure : par une pull
  request relue et un plan approuvé.

## Considered Options

- Des alertes déclarées dans le dépôt et appliquées avec l'infrastructure de
  la production (option retenue)
- Des alertes créées à la main dans Sentry et décrites dans la documentation
- Des alertes déclarées dans le dépôt, dans un état OpenTofu séparé

## Decision Outcome

Option retenue : « Des alertes déclarées dans le dépôt et appliquées avec
l'infrastructure de la production », parce qu'elle fait du dépôt la seule
source des alertes, de leur documentation et de leur cycle de modification,
sans ajouter de workflow.

### Une seule déclaration, deux lecteurs

Chaque alerte est décrite une fois, dans un fichier de données : son nom, son
but, ses déclencheurs, l'environnement surveillé et l'espacement de ses
notifications. OpenTofu lit ce fichier pour créer les règles dans Sentry ; la
génération de la documentation le lit pour publier la page des alertes. Aucun
des deux ne peut décrire une alerte que l'autre ignore.

### Appliquées avec la production

Les règles sont créées dans l'état de l'infrastructure de la production, et
dans aucun autre : dev et les previews ne déclarent aucune alerte. Elles
suivent donc le cycle de la production : le plan de la release les montre,
son approbation les applique. Une règle modifiée à la main dans Sentry
reprend sa déclaration à la release suivante.

Le fournisseur OpenTofu de Sentry propose une ressource d'alerte plus récente,
qui passe par une API que la version du Sentry de l'incubateur n'expose pas.
Les règles utilisent donc la ressource d'alerte historique, dépréciée mais
servie par cette version.

### Recevoir une alerte, c'est rejoindre une équipe

Une règle n'envoie pas d'e-mail à des personnes nommées : elle prévient une
équipe Sentry. Rejoindre cette équipe, ou la quitter, suffit pour s'abonner
ou se désabonner, sans toucher aux règles. L'organisation de l'incubateur
fait valider chaque arrivée dans une équipe par un administrateur.

Les règles préviennent aujourd'hui l'équipe propriétaire du projet : en être
membre donne aussi accès au projet, si bien qu'on ne peut pas recevoir les
alertes sans cet accès. Créer une équipe demande un rôle que l'équipe de la
Coop n'a pas dans l'organisation mutualisée. Cible à atteindre, ticket à
ouvrir : une équipe dédiée aux alertes de la Coop, créée par l'administration
de l'incubateur ; la changer ne modifie que la déclaration des alertes.

### Le jeton qui gère les règles

OpenTofu agit sur Sentry avec un jeton rangé dans le gestionnaire de secrets.
La pratique de référence est le jeton d'une intégration interne, rattaché à
l'organisation et non à une personne ; sa création demande un rôle que
l'équipe n'a pas dans l'organisation mutualisée. Le jeton est aujourd'hui
celui d'une personne, limité à la lecture des projets et à l'écriture des
alertes. Cible à atteindre, ticket à ouvrir : remplacer ce jeton par celui
d'une intégration interne créée par l'administration de l'incubateur. Le
remplacement ne change que la valeur du secret.

### Consequences

- Good, because la page des alertes est générée à chaque publication de la
  documentation et dit toujours ce qui est appliqué.
- Good, because une alerte se discute dans une pull request et s'applique
  après l'approbation d'un plan, comme toute l'infrastructure.
- Good, because chacun s'abonne et se désabonne seul, depuis Sentry.
- Bad, because un jeton invalide fait échouer le plan de la production, et
  donc son déploiement, tant que le secret n'est pas remplacé ; un jeton
  personnel le devient au départ de la personne.
- Bad, because la ressource d'alerte historique est dépréciée : une version
  future du fournisseur peut la retirer avant que le Sentry de l'incubateur
  n'expose l'API de la nouvelle.
- Neutral, because une règle créée à la main dans Sentry n'est pas gérée : elle
  reste en place et n'apparaît pas dans la documentation.

### Confirmation

Le plan de la release liste les règles créées, modifiées ou supprimées. La
page des alertes de la documentation publiée liste les règles déclarées.

## Pros and Cons of the Options

### Des alertes créées à la main dans Sentry et décrites dans la documentation

Aucun jeton n'est à gérer, et une panne de Sentry ne touche jamais le
déploiement. Mais la documentation est écrite à côté des règles : rien ne
garantit qu'elle reste juste, et une règle modifiée dans Sentry ne laisse
aucune trace relue.

### Des alertes déclarées dans le dépôt, dans un état OpenTofu séparé

Un état propre aux alertes, appliqué par son propre job, isole le déploiement
d'un jeton invalide : seul ce job échouerait. Il demande un workflow, un état
et une approbation de plus, pour deux règles.

## More Information

### Où trouver le détail

- [Déclaration des alertes](../../infrastructure/alertes-sentry.json)
- [Guide d'observabilité](../exploitation/observabilite.md)

### Références

- [ADR-011 : Télémétrie isolée dans la configuration](./0011-telemetrie-par-la-configuration.md)
- [ADR-015 : CI GitHub Actions et OpenTofu](./0015-ci-github-actions-et-opentofu.md)
- [Fournisseur OpenTofu de Sentry](https://search.opentofu.org/provider/jianyuan/sentry/latest)
- [Intégrations internes de Sentry](https://docs.sentry.io/organization/integrations/integration-platform/internal-integration/)

### Historique

- 2026-12-21, Marc Gavanier : rédaction initiale de l'ADR.
