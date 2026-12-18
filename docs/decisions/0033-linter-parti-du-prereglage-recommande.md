---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Le linter part du préréglage recommandé et borne la taille du code

## Context and Problem Statement

Le linter partait d'un préréglage vide et ne réactivait qu'une liste de
règles choisies une à une. Chaque règle qu'une nouvelle version du linter
ajoutait restait éteinte sans que personne ne l'ait décidé, et les règles
recommandées qu'on n'avait pas listées ne vérifiaient rien.

Rien ne bornait non plus la taille d'une fonction ni sa complexité, rien
n'obligeait à nommer un nombre, et plusieurs écritures concurrentes
coexistaient (tableaux, conversions, définitions de types). Ces points ne
tenaient qu'à la relecture.

L'[ADR-032](./0032-style-declaratif-verifie-par-l-outil.md) a déjà confié
le style déclaratif au même linter, par un plugin.

## Decision Drivers

- Une règle qu'un outil peut vérifier va dans l'outil, pas dans une
  consigne.
- Une règle écartée l'est par une décision écrite, pas par omission.
- Une exception se lit dans la configuration, pas dans le code.

## Considered Options

- Le préréglage recommandé, complété et borné (option retenue)
- Garder une liste de règles choisies
- Le préréglage recommandé seul

## Decision Outcome

Option retenue : « Le préréglage recommandé, complété et borné ». Le linter
part de toutes les règles recommandées, en ajoute une cinquantaine en
erreur, et chaque règle écartée l'est dans la configuration, pour une raison
donnée dans le commit qui l'écarte.

### Ce qui s'ajoute au préréglage

- La taille : une fonction tient en cinquante lignes et sous une complexité
  cognitive de quinze. Une fonction trop longue se découpe en fonctions
  pures nommées ; un composant, en sous-composants rangés dans leur propre
  fichier.
- Les nombres : un nombre qui n'est pas évident est une constante dont le
  nom dit ce qu'il signifie, jamais sa valeur. Les durées partent de
  constantes communes.
- La performance : ni `delete`, ni accumulateur recopié à chaque tour, ni
  import d'un module entier, ni expression régulière recompilée à chaque
  appel.
- Une seule écriture : accolades sur chaque bloc, ternaires non imbriqués,
  alias de types plutôt qu'interfaces, conversions explicites, négations
  regroupées, séparateurs de milliers.
- Les modules : une fonction asynchrone attend quelque chose ; un module de
  composants n'exporte que des composants, pour le rechargement à chaud ;
  un fichier porte le nom de son export ou un nom en kebab-case.
- La console, les tests isolés ou sautés et les types ambigus sont refusés.

### Ce qui s'en écarte

Les tests, les stories, les fixtures, les étapes des scénarios et les
tests de bout en bout échappent aux règles de taille, de nombres et
d'expressions régulières : un test est une suite d'étapes et de valeurs
écrites en clair. Les feuilles de style qui surchargent le design system de
l'État gardent leurs `!important` et l'ordre de ses sélecteurs. Les images
statiques restent des balises `img`, le passage au composant d'image de
Next étant un changement d'interface à part. Les autres exceptions sont
des fichiers exclus un à un.

### Consequences

- Good, because une nouvelle règle recommandée s'applique dès la montée de
  version du linter, et se discute si elle gêne.
- Good, because une fonction longue ou un nombre sans nom casse le lint au
  lieu d'attendre la relecture.
- Good, because les exceptions sont visibles en un seul endroit.

- Bad, because la mise en conformité a touché une grande partie du code de
  production, et la mutation de la CI mute chaque fichier touché.
- Bad, because une montée de version du linter peut demander une mise en
  conformité avant de passer.

### Confirmation

La commande de lint générale passe le linter sur tout le dépôt, et la CI
la lance à chaque pull request.

## Pros and Cons of the Options

### Garder une liste de règles choisies

Aucun travail de mise en conformité, mais les règles nouvelles restent
éteintes sans décision, et la taille comme les nombres restent à la
relecture.

### Le préréglage recommandé seul

Il donne les règles de correction, mais ni les bornes de taille, ni les
nombres nommés, ni les écritures uniques que les conventions demandent.

## More Information

### Où trouver le détail

Les règles normatives sont dans les
[conventions d'architecture des features](../../.claude/conventions/feature-architecture.md),
section du style de code. Les règles et leurs exclusions sont dans la
[configuration de Biome](../../biome.json).

### Références

- [ADR-032 : Le style déclaratif est vérifié par l'outil](./0032-style-declaratif-verifie-par-l-outil.md)
- [Biome, règles du linter](https://biomejs.dev/linter/)

### Historique

- 2026-12-18, Marc Gavanier : rédaction initiale de l'ADR.
