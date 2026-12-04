---
status: "accepted"
date: 2026-12-04
decision-makers:
  - Marc Gavanier
---

# ProConnect, seule source de l'employeuse après une rupture de contrat

## Context and Problem Statement

L'[ADR-002](./0002-migration-structures-employeuses-vers-main.md) range la
structure employeuse d'une personne dans main, où plusieurs sources la
déclarent : le dispositif conseiller numérique pour les personnes sous
contrat, et la Coop pour les autres. Une activité fige, à sa date,
l'employeuse de la personne et son statut de conseiller numérique.

Après la rupture d'un contrat, rien ne désignait plus de façon fiable où la
personne exerce. Le dispositif notifie souvent les ruptures avec retard :
son affectation restait alors active et continuait d'imposer l'ancienne
structure, même quand la personne en déclarait une nouvelle. L'import de
l'organisation ProConnect à la connexion ignorait aussi toute personne encore
comptée en poste par le dispositif. Et les activités saisies entre la rupture
et la nouvelle déclaration restaient rattachées à l'ancienne structure.

Un relevé sur une copie de la production a compté 820 personnes dont la
rupture était passée sans nouveau contrat ; 399 d'entre elles avaient rompu
depuis plus d'un an, et concentraient près de 80 % des activités à
réattribuer.

## Decision Drivers

- Une seule source de vérité pour l'employeuse, une fois le contrat rompu.
- Ne jamais réécrire sans l'accord de la personne les activités déjà saisies.
- Ne pas faire réécrire des activités anciennes, dont les statistiques ont
  déjà été consultées.
- Limiter les sollicitations du support.

## Considered Options

- L'organisation ProConnect, confirmée par la personne
- La saisie libre de la structure dans la Coop, comme avant la rupture
- Le choix de la structure dans le seul écran de confirmation

## Decision Outcome

Option retenue : « L'organisation ProConnect, confirmée par la personne »,
parce qu'elle donne une source unique, déjà vérifiée par ProConnect, et
qu'elle laisse la personne décider du sort de ses activités.

### ProConnect déclare l'employeuse après la rupture

À la connexion, l'organisation ProConnect devient l'employeuse de la personne
dès que sa dernière rupture est passée et qu'aucun contrat n'est actif, même
si le dispositif la compte encore en poste. Tant qu'un contrat est actif, le
dispositif reste la source de l'employeuse.

### La structure déclarée depuis la rupture passe devant le dispositif

Quand une personne n'a plus de contrat actif, une structure déclarée par la
Coop après sa dernière rupture passe devant l'affectation du dispositif
restée active. L'écran de confirmation, la saisie des activités et toutes les
listes lisent ainsi la même employeuse.

### La personne confirme sa structure

Après une rupture, la Coop demande à la personne de confirmer la structure
déclarée par ProConnect, tant qu'elle ne l'a pas fait depuis cette rupture.
Si elle confirme, ses activités saisies du lendemain de la rupture jusqu'au
jour de la confirmation rejoignent cette structure et ne comptent plus pour le
dispositif ; les CRA v1 ne changent pas. Si elle refuse, ou si aucune
structure n'est déclarée, seule sa session de la Coop est fermée et elle est
conduite vers la gestion de ses organisations dans ProConnect, pour revenir
avec la bonne organisation.

### Les ruptures de plus d'un an sont réputées confirmées

À la mise en place, la confirmation est réputée donnée pour les personnes
dont la dernière rupture date de plus d'un an : leurs activités ne sont pas
réécrites et l'écran ne leur est pas présenté.

### Consequences

- Good, because l'employeuse d'une personne sans contrat ne dépend plus que
  de ProConnect, sans saisie concurrente ni affectation périmée.
- Good, because les activités ne changent de structure qu'avec l'accord de la
  personne, sur une période bornée.
- Bad, because une personne doit passer par ProConnect pour corriger son
  organisation, ce qui ajoute une étape hors de la Coop.
- Bad, because une personne dont la rupture a plus d'un an garde ses
  activités sur l'ancienne structure, même si elle a changé d'employeur.
- Neutral, because la règle « rupture passée, aucun contrat actif » est
  dupliquée entre la feature des médiateurs et celle de l'employeuse, qui ne
  peuvent pas dépendre l'une de l'autre.

### Confirmation

Les scénarios des abilities ci-dessous jouent chaque règle contre une vraie
base.

## Pros and Cons of the Options

### La saisie libre de la structure dans la Coop

Elle laissait deux sources concurrentes, la saisie et ProConnect, et ne
vérifiait pas l'existence de la structure. Elle a été écartée pour garder une
source unique.

### Le choix de la structure dans le seul écran de confirmation

Choisir la structure à l'écran, sans corriger la priorité du dispositif,
aurait laissé la saisie des activités et les listes sur l'ancienne
structure : la personne aurait vu deux employeuses différentes.

## More Information

### Où trouver le détail

- [Rattacher à une employeuse](../../src/features/employeuse/abilities/rattacher-a-une-employeuse/)
- [Consulter l'employeuse à confirmer](../../src/features/employeuse/abilities/consulter-l-employeuse-a-confirmer/)
- [Confirmer l'employeuse après une rupture](../../src/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/)
- [Réattribuer les activités à l'employeuse](../../src/features/activites/abilities/reattribuer-les-activites-a-l-employeuse/)

### Références

- [ADR-002](./0002-migration-structures-employeuses-vers-main.md) : les
  structures employeuses dans main.

### Historique

- 2026-12-04, Marc Gavanier : rédaction initiale de l'ADR.
