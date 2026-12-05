---
status: "accepted"
date: 2026-12-05
decision-makers:
  - Marc Gavanier
---

# ProConnect, seule source de l'employeuse hors dispositif

## Context and Problem Statement

L'[ADR-026](./0026-proconnect-seule-source-de-l-employeuse-apres-une-rupture.md)
fait de l'organisation ProConnect la seule source de l'employeuse d'une
personne après la rupture de son contrat. Ailleurs, la Coop laissait encore
saisir la structure employeuse par une recherche libre : à l'inscription, et
avant d'enregistrer une activité quand aucune employeuse n'était connue.

Cette saisie faisait concurrence à ProConnect : la structure choisie pouvait
différer de l'organisation déclarée dans ProConnect, sans que rien ne les
réconcilie. Elle seule marquait aussi l'étape « structure employeuse » de
l'inscription comme franchie, alors que les personnes rattachées par leur
SIRET ou par le dispositif ne la franchissaient jamais. Enfin, rien
n'empêchait de valider son inscription sans employeuse en contournant
l'étape.

## Decision Drivers

- Une seule source de vérité pour l'employeuse de toute personne hors
  dispositif.
- Une inscription de médiateur ou de conseiller numérique ne se termine pas
  sans employeuse connue.
- Ne pas dépendre d'une marque d'étape que la plupart des parcours ne posent
  pas.

## Considered Options

- Renvoyer vers ProConnect partout où l'employeuse manque
- Garder la recherche libre en plus de ProConnect

## Decision Outcome

Option retenue : « Renvoyer vers ProConnect partout où l'employeuse manque »,
parce qu'elle supprime la seule source concurrente et qu'elle reprend le
parcours déjà décidé après une rupture.

### ProConnect remplace la recherche de structure

Quand l'employeuse d'une personne n'est pas connue, l'inscription et
l'enregistrement d'une activité ne proposent plus de la rechercher : ils
invitent à renseigner son organisation dans ProConnect. Le bouton ferme la
seule session de la Coop et conduit vers la gestion des organisations de
ProConnect Identité, celle de l'environnement de la fédération utilisée.

### L'employeuse connue tient lieu d'étape franchie

L'inscription ne marque plus l'étape de la structure employeuse : elle
regarde si une employeuse est connue. Un médiateur ou un conseiller numérique
sans employeuse est ramené à cette étape s'il tente d'aller plus loin, et la
validation de son inscription est refusée. Un coordinateur n'a pas besoin
d'employeuse pour s'inscrire.

### Consequences

- Good, because l'employeuse ne vient plus que de ProConnect ou du dispositif.
- Good, because aucune inscription de médiateur ne se termine sans employeuse.
- Bad, because une personne sans organisation ProConnect doit quitter la Coop
  pour la renseigner, puis se reconnecter.
- Bad, because un conseiller encore en poste sans structure ne peut pas se
  débloquer par ProConnect : il passe par le support.
- Neutral, because la colonne qui marquait l'étape n'est plus ni lue ni
  écrite ; elle sera supprimée une fois ce changement déployé.

### Confirmation

Les scénarios des abilities d'inscription et un test de bout en bout de
l'inscription sans employeuse vérifient le blocage.

## Pros and Cons of the Options

### Garder la recherche libre en plus de ProConnect

Elle évitait de quitter la Coop, mais laissait deux sources concurrentes pour
la même information, que rien ne réconciliait.

## More Information

### Où trouver le détail

- [Valider son inscription](../../src/features/inscription/abilities/valider/)
- [Vérifier ses informations](../../src/features/inscription/abilities/verifier-informations/)

### Références

- [ProConnect, seule source de l'employeuse après une rupture de
  contrat][adr-026]

[adr-026]: ./0026-proconnect-seule-source-de-l-employeuse-apres-une-rupture.md

### Historique

- 2026-12-05, Marc Gavanier : rédaction initiale de l'ADR.
