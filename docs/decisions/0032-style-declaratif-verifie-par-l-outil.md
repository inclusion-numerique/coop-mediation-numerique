---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Le style déclaratif est vérifié par l'outil

## Context and Problem Statement

Les conventions du dépôt demandent un code déclaratif : aucune variable
réassignable, aucun `else`, aucune boucle, et aucun transtypage par `as` ;
l'[ADR-005](./0005-domaine-en-value-objects-brandes.md) fait des smart
constructors la seule façon de créer une valeur du domaine, et
l'[ADR-009](./0009-formulaires-tanstack-form.md) tolère le seul transtypage
qu'impose la signature de TanStack Form.

Rien ne le vérifiait. Ces règles ne tenaient que par la relecture, et la
première mesure en a trouvé cent cinquante écarts, dont cent six
transtypages, dans le code de production.

Un transtypage est le plus coûteux de ces écarts : il fait taire le
compilateur au lieu de vérifier la donnée. Les réponses des API externes
étaient ainsi transtypées vers des types recopiés de leur documentation, qui
annonçaient non nuls des champs que l'API rend à null.

## Decision Drivers

- Une règle qu'un outil peut vérifier va dans l'outil, pas dans une
  consigne.
- Une exception se lit dans la configuration, pas dans le code.
- Le linter du dépôt est déjà Biome ; pas de second linter pour quatre
  règles.

## Considered Options

- Un plugin GritQL de Biome (option retenue)
- ESLint et un plugin de programmation fonctionnelle
- Les conventions et la relecture

## Decision Outcome

Option retenue : « Un plugin GritQL de Biome ». Un plugin du linter refuse
les variables réassignables, les `else`, toutes les formes de boucle et les
transtypages par `as`, sauf `as const`, dans le code de production.

### La règle porte sur le code de production

Les tests, les stories, les étapes des scénarios et les déclarations de types
en sont exclus : ils ont leurs propres règles.

### Un transtypage se remplace par une vérification

Une donnée externe se lit par un schéma Zod, qui ne décrit que ce que le code
lit. Une valeur du domaine se construit par son smart constructor. Une clé
d'enregistrement se reconnaît par un garde de type contrôlé à l'exécution.
Ailleurs, on pose le type réel de la valeur, au lieu de le corriger après
coup.

### Les exceptions sont nommées dans la configuration

Le transtypage que tolère l'ADR-009 est reconnu par la règle elle-même. Les
autres exceptions sont des fichiers exclus un à un, quand TypeScript ne sait
pas exprimer le type sans transtypage : une clé calculée générique, une
composition dont le type se calcule à partir de ses pièces, un enchaînement
de middlewares dont le contexte s'enrichit, un composant générique chargé à
la demande, un type d'une bibliothèque tierce incompatible avec React 19, et
la valeur partielle d'un champ de sélection. Chaque exclusion est justifiée
dans le commit qui l'ajoute.

### Consequences

- Good, because un écart casse le lint, en local comme en CI, au lieu
  d'attendre la relecture.
- Good, because les réponses des API externes sont validées à l'entrée, et
  un champ absent devient une erreur lisible au lieu d'une valeur fausse.
- Good, because les exceptions sont visibles en un seul endroit.

- Bad, because un fichier exclu échappe aussi aux autres règles du plugin.
- Bad, because l'interdiction des mutations et des assertions de non-nullité
  reste à la relecture.

### Confirmation

La commande de lint générale passe le plugin sur tout le code de
production, et la CI la lance à chaque pull request.

## Pros and Cons of the Options

### ESLint et un plugin de programmation fonctionnelle

Il couvre ces règles et d'autres, comme les mutations, mais il aurait fallu
installer, configurer et faire tourner un second linter à côté de Biome.

### Les conventions et la relecture

C'était l'état d'avant. Les écarts s'accumulaient, et un transtypage passait
inaperçu dans un gros diff.

## More Information

### Où trouver le détail

Les règles normatives sont dans les
[conventions d'architecture des features](../../.claude/conventions/feature-architecture.md),
section du style de code. Le plugin et ses exclusions sont dans la
[configuration de Biome](../../biome.json).

### Références

- [ADR-005 : Domaine modélisé par des value objects brandés](./0005-domaine-en-value-objects-brandes.md)
- [ADR-009 : Formulaires avec TanStack Form](./0009-formulaires-tanstack-form.md)
- [Biome, plugins GritQL](https://biomejs.dev/linter/plugins/)
- [TypeScript, clés calculées génériques](https://github.com/microsoft/TypeScript/issues/13948)

### Historique

- 2026-12-18, Marc Gavanier : rédaction initiale de l'ADR.
