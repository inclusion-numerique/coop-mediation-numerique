---
status: "accepted"
date: 2026-12-15
decision-makers:
  - Marc Gavanier
---

# Stories exécutées et comparées dans la CI

## Context and Problem Statement

Les stories montrent les composants et les pages dans leurs différents états.
Un service externe recevait celles de chaque branche, en prenait des captures
et les comparait à celles de la branche principale
([ADR-015](./0015-ci-github-actions-et-opentofu.md)).

Ses résultats n'étaient consultables que chez lui, et il ne bloquait rien :
des stories plantaient à l'affichage sans que personne ne le sache. Une
minorité de composants et de pages avaient une story, donc la comparaison ne
portait que sur une petite partie de l'interface.

## Decision Drivers

- Rien qui dépende d'un service tiers : tout s'exécute dans la CI.
- Des résultats conservés avec le run et publiés avec la documentation, comme
  la couverture
  ([ADR-022](./0022-couverture-agregee-et-publiee.md)).
- Les outils officiels de Storybook et de Vitest, plutôt qu'un script maison.
- L'accessibilité vérifiée à chaque changement, pas seulement lors d'un audit.

## Considered Options

- Exécuter les stories comme des tests Vitest (option retenue)
- Capturer les stories avec un outil de comparaison d'images dédié
- Garder le service externe

## Decision Outcome

Option retenue : « Exécuter les stories comme des tests Vitest », parce que
c'est la voie officielle de Storybook et qu'elle réutilise le lanceur de tests
du dépôt.

### Une story par page et par composant partagé

Chaque page d'une feature, chaque courriel et chaque composant d'une librairie
a sa story à côté de lui. Un courriel s'y affiche tel qu'il sera reçu, compilé
par la version navigateur de son outil de mise en forme ; les gabarits communs
des courriels n'ont pas de story à eux, les courriels qui les emploient les
montrent. La structure du dépôt est vérifiée par l'outil, qui refuse
une page ou un composant sans story.

### Une story qui plante bloque la fusion

Chaque story s'affiche dans un vrai navigateur et joue ses interactions. Une
erreur fait échouer la CI.

### Un défaut d'accessibilité bloque la fusion

Chaque story passe l'analyse d'axe, par le module officiel de Storybook. Un
écran s'y vérifie sans compte, sans connexion et sans base. Une violation fait
échouer la CI : on corrige le composant, ou on justifie l'exception dans la
story qui la porte. Un simple signalement s'accumulerait sans être lu.

Axe ne voit que l'écran tel qu'il s'affiche. Chaque story est donc aussi
contrôlée dans les conditions qu'un audit fait varier : les contrastes en thème
sombre, l'affichage à 320 px de large sans défilement horizontal, et le texte
dont l'espacement augmente sans être coupé. La taille minimale des cibles,
demandée par WCAG 2.2, est vérifiée par axe. Les courriels en sont exclus : leur
gabarit a une largeur fixe et un seul thème.

Le parcours au clavier n'a pas de contrôle général. Essayé sur toutes les
stories, il ne signalait que des fenêtres qui retiennent le focus à dessein. Il
se teste dans les stories d'interaction des composants concernés.

Le linter vérifie en plus le code avec ses règles d'accessibilité. Il voit ce
que l'affichage ne montre pas, axe voit le résultat assemblé. Quand les deux se
contredisent, axe l'emporte et l'exception se déclare pour le seul fichier
concerné, dans la configuration du linter.

Ces contrôles ne détectent qu'une partie des défauts : ils ne remplacent pas un
audit RGAA.

### Un HTML invalide bloque la fusion

Le HTML de chaque story passe au validateur du W3C, celui qu'un audit RGAA
emploie. Axe n'a plus de règle pour la validité du code, et le linter lit
chaque fichier seul : aucun des deux ne voit un bloc placé dans un bouton trois
composants plus haut.

Les écarts produits par une dépendance, que le dépôt ne peut pas corriger, sont
écartés par une liste qui nomme la dépendance en cause. Tout autre écart se
corrige.

Les pages réelles ne sont pas validées une par une : leurs blocs ont leurs
stories, qui montrent aussi les états ouverts, sans serveur ni base. Un
identifiant en double entre deux blocs assemblés par la route peut échapper au
contrôle.

### Une interaction se teste dans la story

Afficher un écran ne dit pas qu'il fonctionne. Les stories qui testent un
comportement jouent un scénario : saisir, envoyer, annuler, essuyer un refus.
L'écran s'y exécute seul, sans serveur ni base ; les actions qu'on lui injecte
sont remplacées par des doublures qui affichent ce qu'elles reçoivent, et le
test lit l'écran plutôt que d'espionner un appel.

Ces stories portent une étiquette. Elles seules entrent dans la couverture,
pour que l'affichage d'un écran n'y passe pas pour un test. La vérification des
imports refuse une action injectée qu'aucune story ne fournit.

Un seul outil teste les composants : les stories. Les parcours complets, qui
traversent l'application, gardent leurs tests de bout en bout.

Les droits, le SQL et le branchement des actions restent hors de leur portée :
ils se testent avec la vraie base.

### Un changement d'apparence se signale sans bloquer

Les captures d'une branche sont comparées à celles de la branche principale.
Un écart est souvent voulu : il est signalé, avec l'image de référence, la
nouvelle et leur différence, mais la relecture seule en juge. Une story sans
référence est nouvelle, elle ne compte pas comme un écart.

### Un seul passage

Afficher une story et la photographier se font dans le même passage, car
c'est l'affichage qui coûte : sur une branche il compare les captures, sur la
branche principale il les refait. Les stories qui testent une interaction se
jouent à part, en parallèle, avec la mesure de leur couverture ; elles n'ont
pas de capture, car elles finissent sur un état passager.

### Les références vivent dans la CI, pas dans git

Chaque fusion dans la branche principale produit les captures de référence et
les conserve avec son run. Elles viennent ainsi toujours de la même machine
que les captures qu'on leur compare, et l'historique git ne porte pas d'image.
L'heure est figée pendant les captures, pour qu'un affichage qui en dépend
reste identique.

### Publiés avec la documentation

Sur la branche principale, le Storybook et le rapport d'exécution rejoignent
le site de documentation. Sur une branche de travail, ils se consultent depuis
le run, et le rapport montre en plus les changements d'apparence.

### Consequences

- Good, because une story cassée se voit avant la fusion.
- Good, because les résultats ne dépendent plus d'un compte ni d'un quota.
- Good, because un écran se teste dans un vrai navigateur, sans monter
  d'environnement, et le scénario se rejoue pas à pas dans Storybook.
- Good, because Storybook, sans webpack, démarre avec l'outillage de Vitest.
- Good, because un défaut d'accessibilité détectable se voit avant la fusion.
- Bad, because une page dont la route assemble plusieurs morceaux n'est
  analysée que par morceaux : un saut de niveau de titre entre deux d'entre eux
  peut échapper au contrôle.
- Bad, because une doublure d'action peut s'écarter de la vraie ; seul son type
  les tient ensemble.
- Bad, because les gestes sont simulés dans la page, pas faits par le pilote du
  navigateur : les parcours complets gardent leurs tests de bout en bout.
- Bad, because un courriel s'y voit comme dans un navigateur, pas comme dans
  chaque messagerie, qui interprète le HTML à sa façon.
- Bad, because le Storybook d'une branche ne se consulte plus par un lien : il
  faut le télécharger.
- Bad, because il n'y a plus d'approbation écran par écran ni d'historique
  visuel.
- Bad, because les références expirent avec la rétention des runs : après une
  longue période sans fusion, la première comparaison ne signale rien.
- Bad, because une story en échec sur la branche principale empêche de
  republier la documentation.

### Confirmation

La CI exécute toutes les stories à chaque push. La vérification de structure
refuse une page ou un composant de librairie sans story, et celle des imports
une action injectée qu'aucune story ne fournit.

## Pros and Cons of the Options

### Capturer les stories avec un outil de comparaison d'images dédié

Plusieurs outils photographient un Storybook et produisent un rapport de
comparaison. Les plus connus ne sont plus maintenus ou ne suivent pas la
version de Storybook du dépôt, et ils n'exécutent pas les interactions.

### Garder le service externe

Rien à maintenir et une approbation écran par écran, mais des résultats hors
du dépôt, un quota de captures et un composant tiers dans la CI.

## More Information

### Où trouver le détail

Les commandes sont décrites dans [`AGENTS.md`](../../AGENTS.md).

### Références

- [ADR-008 : Stratégie de tests](./0008-strategie-de-tests.md)
- [ADR-015 : CI GitHub Actions et OpenTofu](./0015-ci-github-actions-et-opentofu.md)
- [ADR-022 : Couverture agrégée et publiée](./0022-couverture-agregee-et-publiee.md)
- [Storybook, addon Vitest](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
- [Vitest, captures d'écran](https://vitest.dev/guide/browser/visual-regression-testing)

### Historique

- 2026-12-11, Marc Gavanier : rédaction initiale de l'ADR.
- 2026-12-11, Marc Gavanier : révision, tests d'interaction dans les stories.
- 2026-12-12, Marc Gavanier : révision, stories des courriels.
- 2026-12-15, Marc Gavanier : révision, accessibilité vérifiée et bloquante.
