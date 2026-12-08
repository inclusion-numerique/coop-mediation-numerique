---
status: "accepted"
date: 2026-12-08
decision-makers:
  - Marc Gavanier
---

# Les échecs d'une action forment un vocabulaire fermé, rédigé par l'interface

## Context and Problem Statement

L'[ADR-006](./0006-server-actions-et-injection.md) fait de chaque mutation
une server action qui traduit chaque erreur métier en message. Le message
partait du serveur, et son type n'était qu'une chaîne quelconque. Trois
défauts en découlaient.

L'interface ne distinguait pas un motif lisible d'un code technique. Les
contrôles d'accès renvoyaient des codes bruts, une exception imprévue un code
technique, et beaucoup de composants affichaient donc leur propre message
générique en ignorant le motif. Une médiatrice qui ne pouvait pas prendre de
rendez-vous lisait « une erreur est survenue », alors que l'action savait que
sa connexion à RDV Service Public avait expiré.

Rien n'empêchait un message d'emporter une information confidentielle : le
texte d'une exception, une donnée saisie ou un texte venu d'un service
extérieur pouvait atteindre le navigateur, ou une adresse de redirection.

Une action appelée alors que le serveur ne répond pas rejetait sa promesse :
le bouton restait bloqué et aucun message ne s'affichait.

## Decision Drivers

- Ne jamais laisser partir vers le navigateur une information que le serveur
  n'a pas choisie à l'avance.
- Qu'un motif connu de l'action s'affiche toujours, et jamais un code.
- Que l'outil vérifie ces règles, plutôt que la relecture.
- Une seule façon de faire pour toutes les actions.

## Considered Options

- Codes fermés côté serveur, phrases dans l'interface
- Phrases rédigées côté serveur, en littéraux vérifiés par le type
- Afficher tel quel ce que renvoie l'action

## Decision Outcome

Option retenue : « Codes fermés côté serveur, phrases dans l'interface »,
parce qu'un code d'une liste fermée se vérifie entièrement par le type, alors
qu'une phrase ne se vérifie qu'à la relecture. Le serveur ne renvoie que des
codes ; l'interface choisit la phrase qui correspond à chacun.

### Le serveur ne renvoie qu'un code, pris dans une liste fermée

Un échec d'action ne porte qu'un code. C'est le nom de l'erreur métier pour
une erreur de l'ability, ou l'un des codes transverses communs à toutes les
actions : session expirée, action interdite, saisie invalide, maintenance,
erreur technique. Aucune donnée portée par l'erreur métier ne l'accompagne.

Une exception imprévue devient une erreur technique, et une saisie refusée
par le schéma une saisie invalide : ni leur texte ni le détail de la
validation ne quittent le serveur, qui les signale à la télémétrie. Aucune
option ne permet d'exposer le texte d'une exception.

Le même principe vaut pour une redirection : un échec n'y porte qu'un code,
jamais un texte venu d'un service extérieur.

### La clé d'injection déclare les codes de son action

La clé d'injection déclare les codes que l'action peut renvoyer. C'est la clé
qui décide, et la route qui lie une action à une clé ne compile pas si
l'action peut renvoyer un code que la clé ne déclare pas. Une liaison à une
action passe par un liant dédié ; le liant générique refuse une action.

Un code propre à une action ne reprend jamais le nom d'un code transverse :
une même phrase désignerait deux échecs différents.

### L'interface rédige les phrases, à côté du composant qui les affiche

Les phrases vivent dans les libellés de l'interface, à côté du composant qui
les affiche, et non avec l'action. Les phrases des codes transverses sont
écrites une seule fois et complètent les phrases propres à chaque action. Le
type impose une phrase pour chaque code que la clé déclare.

Un composant affiche la phrase du code reçu ; il n'écrit pas son propre
message d'échec.

Une phrase ne révèle pas un fait que la personne n'a pas le droit de
connaître : l'existence d'un compte, d'un bénéficiaire ou d'une donnée d'un
autre médiateur. Ce point relève de la rédaction et de la relecture.

### Un serveur injoignable devient un échec comme les autres

Une action appelée depuis le navigateur ne rejette plus quand le serveur ne
répond pas : elle rend un code dédié, que l'interface affiche comme les
autres. Les interruptions de Next, comme une redirection, passent telles
quelles.

### Consequences

- Good, because aucune information que le serveur n'a pas choisie ne part
  vers le navigateur, et le type le vérifie.
- Good, because un motif connu de l'action s'affiche toujours, et un code
  ajouté sans sa phrase ne compile pas.
- Good, because une panne réseau n'immobilise plus l'interface.
- Bad, because une phrase partagée par deux features s'écrit dans chacune,
  puisqu'aucune feature n'importe l'interface d'une autre.
- Bad, because quelques composants reçoivent encore leur action par une
  propriété plutôt que par injection ; ils appliquent les mêmes règles à
  l'appel, sans le liant dédié. Cible à atteindre, ticket à ouvrir.
- Bad, because une redirection d'échec porte un code qu'aucune page
  n'affiche encore. Cible à atteindre, ticket à ouvrir.
- Neutral, because les routes d'API ont leur propre chemin de réponse : le
  même principe s'y appliquera. Cible à atteindre, ticket à ouvrir.

### Confirmation

Le compilateur refuse une liaison dont l'action renvoie un code que la clé ne
déclare pas, un code sans phrase et une phrase propre pour un code
transverse. Les tests du constructeur d'actions vérifient qu'une exception
ou une chaîne levée n'atteint jamais le navigateur.

## Pros and Cons of the Options

### Phrases rédigées côté serveur, en littéraux vérifiés par le type

Le serveur aurait renvoyé une phrase, que le type aurait limitée aux
littéraux écrits dans le code. Une donnée dynamique n'aurait pas compilé,
mais chaque phrase aurait dû être relue pour s'assurer qu'elle ne révèle
rien. Les textes affichés auraient aussi vécu avec l'action, loin du
composant qui les montre.

### Afficher tel quel ce que renvoie l'action

C'était la pratique la plus répandue. Elle affichait les codes techniques à
la personne et laissait à chaque action le soin de ne rien révéler.

## More Information

### Où trouver le détail

- [Le mode maintenance](../../src/features/maintenance-mode/abilities/regler-la-maintenance/regler-la-maintenance.ability.md),
  dont le refus d'une modification pendant la maintenance ne porte que son
  code.

### Références

- [ADR-006](./0006-server-actions-et-injection.md) : server actions et
  injection, que cet ADR complète.
- [Conventions d'architecture](../../.claude/conventions/feature-architecture.md)

### Historique

- 2026-12-08, Marc Gavanier : rédaction initiale de l'ADR.
