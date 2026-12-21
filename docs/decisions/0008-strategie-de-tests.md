---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Un scénario BDD par ability, Vitest sans isolation ni mock

## Context and Problem Statement

Le découpage en features et en abilities, posé par
l'[ADR-004](./0004-architecture-par-features-et-abilities.md), fait de chaque
cas d'usage une ability. Il fallait une règle de test qui dise, pour chaque
ability, quoi tester et à quel niveau.

Avant la refonte, les tests remplaçaient des modules entiers et vérifiaient
qu'une fonction avait été appelée avec tels arguments. Ces tests suivaient
l'implémentation : un refactoring sans changement de comportement les cassait,
et un vrai défaut pouvait passer si l'appel restait le même.

Les modules qui importaient directement leurs services extérieurs ne pouvaient
être testés qu'en les remplaçant.

Enfin, la suite unitaire était lente : sur un runner à 4 cœurs, Jest avec la
couverture V8 la faisait en 274 s.

## Considered Options

- Un scénario BDD par ability, Vitest sans isolation ni mock (option retenue)
- Un test unitaire et un scénario pour chaque ability
- Des scénarios BDD sur une base en mémoire
- Garder les mocks et accélérer Jest
- Juger les tests unitaires par leur seule couverture

## Decision Outcome

Option retenue : « Un scénario BDD par ability, Vitest sans isolation ni mock
».

Chaque ability est testée par un scénario BDD joué contre une vraie base, et
les tests unitaires sont réservés à la logique pure. Aucun test ne remplace
de module ni n'espionne d'appel : les services extérieurs sont injectés, ce
qui permet de faire tourner Vitest sans isolation.

### Un scénario BDD par ability

Chaque ability a sa spécification en Gherkin, ses étapes, et partage avec les
autres abilities de sa feature des hooks communs. Ces scénarios jouent contre
une vraie base PostgreSQL : ils sont à la fois le test d'acceptation et le test
d'intégration de l'ability.

Une ability de pure consultation n'a pas de spécification : elle affiche ce
qu'on lui passe et ne décide rien, si bien qu'un scénario ne ferait que
recopier la page. Dès qu'elle filtre, restreint par des droits, agrège,
calcule ou choisit ce qu'elle affiche, elle est spécifiée. Une feature sans
ability qui porte une règle de domaine la spécifie à sa racine.

### Des tests unitaires seulement pour la logique pure

Un test unitaire n'existe que là où il y a une logique pure à isoler : un
value object, une règle métier, un presenter. Une requête ou une projection
sans logique n'a que son scénario.

Les tests d'intégration restent pour ce qui traverse plusieurs abilities ou
l'infrastructure.

### Des tests d'interaction pour les écrans

Ce qu'une personne fait dans un écran (saisir, envoyer, annuler) se teste en
affichant cet écran seul dans un navigateur, avec des actions de substitution.
Ces tests ne remplacent ni les scénarios, qui jouent contre la base, ni les
parcours de bout en bout, qui traversent l'application entière.

### Un test unitaire a les droits de son unité

Un test unitaire ou une story isole son unité : il
n'importe que cette unité, son outil de test, et ce que l'unité a elle-même
le droit d'importer. Il n'utilise aucune fixture : il écrit ses valeurs avec
les constructeurs du domaine, quitte à les répéter d'un test à l'autre. Une
valeur partagée par fixture couplerait des tests qui n'ont rien à voir, et
ferait dépendre une unité de ce qu'elle ne connaît pas.

### Les tests de composition sont des racines limitées à leur feature

Un test d'intégration, une étape de scénario, un hook de scénario et les
fixtures qu'ils utilisent composent, comme un point d'entrée. Ils importent
toute ability de leur feature, ses fixtures et la configuration, mais jamais
une autre feature.

### Ni mock ni espion, des doublures écrites à la main

Les tests vérifient des valeurs retournées, jamais des appels. Un module
reçoit ses services extérieurs en paramètre au lieu de les importer. Une
racine de composition assemble ceux de production ; les tests passent des
doublures écrites à la main.

Une doublure répond selon ce qu'on lui demande. Une portée trop large ou une
date fausse se voit donc dans le résultat, sans espionner l'appel.

### Vitest sans isolation

Vitest remplace Jest partout, sans isolation : les modules ne sont pas
rechargés pour chaque fichier de test. C'est possible parce qu'aucun test ne
remplace de module ni ne modifie d'état global ; cinq passes en ordre
aléatoire l'ont vérifié. Sur le même runner à 4 cœurs, la suite unitaire
passe de 274 s à 25 s, couverture comprise.

Les tests se répartissent en deux projets, unitaire et intégration.
L'intégration tourne en série, puisque ses fichiers partagent la base.

### Des tests unitaires jugés par leurs mutants

Une ligne couverte n'est pas une ligne vérifiée : un test qui exécute un
calcul sans regarder son résultat la couvre. Le code pur qui a un test
unitaire à côté de lui (domaine, contrats d'action, implémentations,
logique d'interface et librairies) est donc muté : chaque mutant, une
condition inversée, une constante changée, une branche vidée, doit faire
échouer au moins un test.

Seuls les tests unitaires jugent les mutants, jamais l'intégration ni les
scénarios : ils sont rapides, ils ne touchent pas la base, et c'est d'eux
que la logique pure attend sa vérification. Sur une branche, seuls les
fichiers qu'elle modifie sont mutés, et un score sous 90 % fait échouer la
CI. Un fichier ancien sous le seuil n'est pas une raison de baisser la
barre : il se corrige quand on le touche.

### Une mutation incrémentale, adossée à une référence

Une branche qui touchait des centaines de fichiers de code pur dépassait la
durée de son job : plus de 7 500 mutants pour 30 minutes. La mutation est
donc incrémentale : Stryker garde le résultat de chaque mutant et ne relance
que ceux dont le code ou les tests qui les couvrent ont changé.

Après chaque fusion, une passe sur la branche principale repart de la
référence précédente, mute tout le code pur testé et garde le résultat dans
le cache de GitHub Actions. Stryker ne voit pas ce qui change hors des
fichiers mutés et des tests : la référence est donc liée aux dépendances et
à la configuration de Stryker, et une montée de dépendances repart de zéro.
Chaque semaine, une passe complète la reconstruit aussi, pour les modules
auxiliaires ; une passe après fusion ne peut pas évincer cette passe
complète de la file d'attente. Ces passes publient les mutants survivants
sans échouer : elles mesurent, la branche juge.

Une branche récupère la dernière référence et n'en garde que ses propres
fichiers, pour que le seuil de 90 % les juge seuls : sinon Stryker
reporterait aussi les résultats du reste du code. Sans référence, elle
mute ses fichiers entièrement. Mesuré en local, la passe complète prend
23 minutes, une seconde passe sans changement 1 minute, et une branche de
76 fichiers de librairies passe de 2 min 40 à 25 s.

Le cache est préféré aux artefacts : une branche lit directement le cache de
la branche principale, et la clé la plus récente se retrouve par préfixe,
quand un artefact d'un autre workflow demanderait de chercher la dernière
exécution réussie par l'API.

### Des seuils de couverture qui ne descendent pas

La logique pure se couvre entièrement par ses seuls tests unitaires,
fichier par fichier : le domaine, les presenters, les validations et les
transferts des contrats d'action. Un fichier déjà sous le seuil à
l'arrivée de cette règle est listé dans une table d'exceptions, qui ne
fait que rétrécir ; un fichier nouveau n'y entre pas.

Des seuils globaux, posés sous la couverture unitaire mesurée, empêchent
qu'elle baisse. Ils montent avec elle et ne descendent jamais.

### Intégration et Cucumber sur une base jetable

L'intégration et Cucumber écrivent dans la base et la vident. Ils tournent sur
une base jetable : neuve à chaque exécution en CI, créée puis supprimée en
local.

### Consequences

- Good, because la suite est rapide, et l'ordre des tests n'a pas d'importance.
- Good, because un refactoring qui garde le comportement ne casse plus de test.
- Good, because l'injection explicite a rendu pures des fonctions qui
  dépendaient de services extérieurs.
- Good, because un test qui exécute du code sans le vérifier se voit : ses
  mutants survivent.
- Good, because la couverture de la logique pure ne peut plus que monter.

- Bad, because une doublure écrite à la main est du code à maintenir, et elle
  peut s'écarter du service réel.
- Bad, because ce qui ne se vérifie qu'en espionnant n'est plus testé. Le test
  du client RDV Service Public a été supprimé : seul un test contre ce
  service vaudrait, et il n'offre pas d'environnement de test.
- Bad, because les étapes Cucumber sont globales : deux phrasés identiques
  dans deux fichiers entrent en collision.
- Bad, because l'intégration et Cucumber vident la base. Lancés par erreur sur
  une base restaurée depuis la production, ils l'effacent.
- Bad, because un test qui sème une valeur calculée par la base doit semer les
  vraies lignes qui la produisent.
- Bad, because sans fixture, des tests unitaires répètent les mêmes valeurs.
- Bad, because muter allonge la CI d'une branche qui touche du code pur,
  et une passe complète demande bien plus longtemps qu'une suite de tests.
- Bad, because une référence incrémentale ne voit pas un changement des
  modules auxiliaires : jusqu'à la reconstruction de la semaine, un mutant
  peut garder un résultat périmé.
- Bad, because une référence évincée du cache ramène une branche à la
  mutation entière de ses fichiers, avec le risque de dépasser son délai.
- Bad, because certains mutants sont équivalents au code d'origine : aucun
  test ne peut les tuer, et ils pèsent sur le score.
- Bad, because la table des fichiers sous le seuil est une dette visible,
  qu'il faut résorber fichier par fichier.

## Pros and Cons of the Options

### Un test unitaire et un scénario pour chaque ability

Une ability sans logique pure n'aurait qu'un test unitaire qui recopie un objet
littéral. Il ne protège rien et double le coût d'un changement.

### Des scénarios BDD sur une base en mémoire

Une base en mémoire ne vérifie ni le SQL brut, ni les contraintes, ni les
triggers. Le scénario n'aurait plus rien d'un test d'intégration.

### Garder les mocks et accélérer Jest

Ajouter des workers ne règle pas le coût de la couverture. Et garder les mocks
impose l'isolation, qui est justement ce qui coûte.

### Juger les tests unitaires par leur seule couverture

La couverture dit quelles lignes un test exécute, pas ce qu'il vérifie. Un
test sans assertion utile atteint 100 % ; seul un mutant qui survit le
révèle.

## More Information

### Où trouver le détail

Les abilities de chaque feature, dans le
[dossier des features](../../src/features/), décrivent chaque comportement dans
leur spécification en Gherkin ; ce sont des specs exécutables, qui font foi,
et les étapes Cucumber placées à côté de chacune les jouent. Les règles
normatives sur les tests sont dans la section 7 des
[conventions d'architecture des features](../../.claude/conventions/feature-architecture.md).

### Références

- [ADR-004 : Architecture par features et abilities](./0004-architecture-par-features-et-abilities.md)
- [ADR-005 : Domaine modélisé par des value objects brandés](./0005-domaine-en-value-objects-brandes.md)
- [`.claude/conventions/feature-architecture.md`](../../.claude/conventions/feature-architecture.md)
  — section 7, tests
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md#tests) — section Tests

### Historique

- 2026-11-17, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-11-24, Marc Gavanier : révision, exemption des abilities de pure
  consultation et spécification d'une feature sans ability.
- 2026-11-25, Marc Gavanier : révision, droits d'un test unitaire réduits à
  ceux de son unité, sans fixture, et tests de composition limités à leur
  feature.
- 2026-12-11, Marc Gavanier : révision, tests d'interaction des écrans.
- 2026-12-18, Marc Gavanier : révision, tests unitaires jugés par leurs
  mutants et seuils de couverture de la logique pure.
- 2026-12-18, Marc Gavanier : révision, mutation incrémentale adossée à une
  référence de la branche principale.
