---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Télémétrie isolée dans la configuration

## Context and Problem Statement

### Sentry importé partout

Sentry était importé directement dans toute l'application : features,
bibliothèques, adaptateurs, routes, jobs, composants. Juste avant la migration,
une quarantaine de fichiers l'importaient.

### Un comportement qui dépendait du contexte d'exécution

Sous Next, la fonction de signalement de Sentry existait. Hors de Next, par
exemple dans un job lancé en local, elle n'existait pas : l'appel levait une
erreur dans le bloc de rattrapage, qui masquait l'erreur d'origine et faisait
planter le job. Un job de synchronisation RDV Service Public lancé en local
échouait ainsi, et cachait la vraie cause : un nom d'hôte non résolu.

### Une parade qui perdait des erreurs

La parade fut de rendre l'appel optionnel partout. Elle évitait le plantage,
mais une erreur pouvait alors disparaître sans laisser de trace.

### Des tests qui devaient remplacer Sentry

Un module qui importe Sentry ne se teste qu'en remplaçant ce module. Cela va
contre la règle de tests posée par l'[ADR-008](./0008-strategie-de-tests.md) :
ni mock de module, ni espion.

## Considered Options

- Télémétrie isolée dans la configuration (option retenue)
- Garder l'appel optionnel à Sentry partout

## Decision Outcome

Option retenue : « Télémétrie isolée dans la configuration ».

Sentry n'est connu que de la configuration, qui choisit une implémentation de
télémétrie par environnement. Le reste de l'application dépend d'interfaces
neutres, prises dans la configuration par les racines de composition et reçues
par injection partout ailleurs.

### Un seul dossier importe Sentry

Un seul dossier de configuration importe Sentry et l'initialise. Le reste de
l'application dépend d'interfaces de télémétrie neutres, qui ne disent rien
de l'outil qui les implémente.

### Une implémentation par environnement, choisie par une variable d'environnement

Le signalement d'erreurs a une implémentation par environnement : Sentry en
production, la console en développement, rien en CI. Une variable
d'environnement choisit la variante. Elle est générée à l'installation et
régénérée au build, qui livre la variante de production.

### Seuls les environnements construits depuis la branche principale signalent

La production et l'environnement de recette, construits tous deux depuis la
branche principale, envoient leurs erreurs à Sentry et y publient leurs source
maps. Une preview reçoit la variante de production sans l'adresse de Sentry :
elle ne signale rien et ne publie aucune source map. Ses erreurs se lisent
dans les journaux de son conteneur.

Une preview vit le temps d'une pull request. Ses erreurs mêlaient au suivi de
la production des environnements éphémères, qu'il fallait purger à sa
destruction ; sans envoi, il n'y a plus rien à purger.

Le build de chaque environnement qui signale vérifie que Sentry l'a traité et
qu'il a produit des source maps : sans elles, les erreurs de la version
seraient illisibles. Un envoi qui échoue n'est qu'un avertissement, pour ne
pas bloquer une mise en production à cause d'une indisponibilité de Sentry.

### Les racines de composition prennent le signaleur, le reste le reçoit

Les racines de composition prennent le signaleur d'erreurs dans la
configuration. Le domaine, la logique d'interface et les bibliothèques
reçoivent ce dont ils ont besoin par injection.

Le constructeur d'actions de l'[ADR-006](./0006-server-actions-et-injection.md)
reçoit le signaleur en option ; la configuration lui fournit le sien.

### Les appels externes sont signalés à un seul endroit

Un appel à un service externe est enveloppé dans la configuration de ce
service. Un échec y est signalé une fois : les features qui l'appellent n'ont
pas à le signaler elles-mêmes.

### Les features ne mesurent pas de durée

Les features ne mesurent pas le temps de leurs opérations : une mesure mêlée
au code d'une feature la couple à la télémétrie et brouille ce qu'elle fait.
Les mesures de durée qui accompagnaient le câblage des abilities sont
retirées. La durée d'un job est journalisée par son point d'entrée ; celle
d'une server action ne l'est pas. Cible à atteindre, ticket à ouvrir.

### Un journal structuré, écrit par la composition

Le journal a lui aussi une implémentation par environnement : des lignes
JSON sur la sortie standard en production, que la plateforme collecte sans
agent, la console en développement, rien en CI.

Une server action répond avec succès quel que soit son résultat : son issue
ne se lit nulle part ailleurs que dans le journal. Le constructeur d'actions
écrit donc l'issue de chaque action, sous un nom fait de sa feature et de son
ability, avec le code d'échec fermé. Le point d'entrée des jobs écrit leur
début, leur fin et leur échec. Les features n'en voient rien.

Le journal ne reçoit que des noms d'événements et des attributs fermés :
code d'échec, durée, type d'erreur. Ni saisie, ni donnée rendue, ni message
d'exception, qui peuvent porter une donnée personnelle. Le détail d'une
erreur reste au signaleur, qui le nettoie avant l'envoi.

### Chaque requête porte un identifiant

L'application n'a pas de serveur frontal à elle. C'est son point d'entrée
réseau qui pose l'identifiant de chaque requête : il garde celui de la
plateforme s'il est bien formé, et en génère un sinon. L'identifiant entre
dans les lignes du journal d'une server action et en étiquette dans les
erreurs du signaleur, pour aller de l'une à l'autre.

### Les violations de la politique de sécurité du contenu partent à Sentry

Une violation de la politique de sécurité du contenu ne laissait aucune
trace : le navigateur bloquait, et personne ne le savait. Le navigateur
envoie désormais ses rapports au projet Sentry, à une adresse dérivée de
son DSN, sans passer par le code de l'application. Comme les erreurs, ils
ne partent que des environnements construits depuis la branche principale.

Pour durcir la politique sans rien casser, une seconde politique, plus
stricte, est posée en rapport seulement : elle ne bloque rien et signale ce
que son passage en mode bloquant casserait. Elle n'admet que les scripts qui
portent un nonce tiré à chaque requête ; un nonce impose le rendu à la
demande de toutes les pages. Les tests de bout en bout échouent sur toute
violation de la politique appliquée. Le passage de la politique stricte en
mode bloquant, une fois ses rapports lus : cible à atteindre, ticket à
ouvrir.

### Les usages se mesurent par des événements fermés

La mesure d'audience ne comptait que les pages vues. Elle mesure aussi
des événements : par où passe la personne, ce qu'elle choisit, ce qu'elle
abandonne, le temps qu'elle y passe. Ce que le serveur sait déjà, comme
l'issue d'une action, reste au journal.

Seule la configuration de télémétrie connaît l'outil de mesure. Les
features reçoivent une fonction de mesure neutre par injection, et le
point d'entrée la fournit ; une mesure qui échoue ne casse jamais l'usage.
Chaque feature type ses mesures par une liste fermée, et la configuration
tient le catalogue des catégories et des actions : elle refuse ce qui n'y
figure pas, un nom qui n'est pas un choix d'interface fait de lettres, et
une valeur qui n'est pas un entier positif. Aucune donnée personnelle ne
part : ni nom, ni adresse, ni identifiant, ni saisie, ni texte libre.

Le temps passé dans une saisie est une mesure d'usage, pas la durée d'une
opération : il ne contredit pas la règle qui retire aux features la mesure
de leurs opérations.

Le profil de la personne connectée, médiateur, coordinateur ou conseiller
numérique, part dans une dimension personnalisée.

### Consequences

- Good, because un job lancé hors de Next ne peut plus planter à cause de
  Sentry : en développement, l'erreur va à la console.
- Good, because les tests n'ont plus à remplacer Sentry.
- Good, because la CI n'envoie rien à Sentry.
- Good, because changer d'outil de signalement ne touche que le dossier de
  télémétrie.
- Good, because Sentry ne reçoit que les erreurs des environnements construits
  depuis la branche principale : détruire une preview n'y laisse rien.
- Good, because l'échec d'une server action laisse une trace, même quand
  elle répond avec succès.
- Good, because une erreur signalée se retrouve dans les journaux par
  l'identifiant de sa requête.
- Good, because une violation de la politique de sécurité du contenu se lit
  dans Sentry, et ce que la politique stricte refuserait aussi.
- Good, because la mesure des usages ne peut transmettre qu'un choix
  fermé ou un nombre, et ne part qu'en production.

- Bad, because le fichier de variante n'existe pas dans un clone neuf tant que
  la génération n'a pas tourné. L'installation le fait ; une variable
  d'environnement mal positionnée au build livrerait la mauvaise variante.
- Bad, because retirer Sentry a privé le paquet de fixtures des types globaux
  de Next, qui lui arrivaient par Sentry : next a rejoint ses dépendances.
- Bad, because quelques modules hors des racines de composition importent encore
  le signaleur directement au lieu de le recevoir par injection. Cible à
  atteindre, ticket à ouvrir.
- Bad, because la durée des server actions n'est plus mesurée.
- Bad, because le nom d'une server action est écrit à la main : l'outil
  vérifie sa feature, mais pas son ability.
- Bad, because l'identifiant de requête n'est relié qu'aux server actions et
  aux erreurs non rattrapées : les routes et les rendus ne journalisent rien.
- Bad, because une erreur propre à une preview ne se voit que dans les
  journaux de son conteneur.
- Bad, because les rapports de violation échappent à la protection des
  données de l'application : seul un réglage du projet Sentry retire
  l'adresse IP.
- Bad, because aucune page n'est plus rendue à l'avance : chacune l'est à
  la demande, pour porter son nonce.
- Bad, because une navigation dans l'application ne compte pas comme une
  page vue. Cible à atteindre, ticket à ouvrir.
- Bad, because le catalogue des événements et les listes fermées des
  features sont écrits deux fois : l'outil ne vérifie pas qu'ils
  concordent, et un événement hors catalogue est perdu sans bruit.

## Pros and Cons of the Options

### Garder l'appel optionnel à Sentry partout

Il empêchait le plantage hors de Next, mais au prix d'un signalement perdu sans
bruit. Et il laissait Sentry importé partout, donc remplacé partout dans les
tests.

## More Information

### Où trouver le détail

Le mode d'emploi de la télémétrie, ses variantes et la façon de les
générer sont dans la section « Telemetry » d'[`AGENTS.md`](../../AGENTS.md).
Ce qui est capté, où le lire et comment relier les signaux est dans le
[guide d'observabilité](../exploitation/observabilite.md).
Les règles normatives sur l'injection et les tests sans mock sont dans les
[conventions d'architecture des features](../../.claude/conventions/feature-architecture.md).

### Références

- [ADR-006 : Server actions et injection, à la place de tRPC](./0006-server-actions-et-injection.md)
- [ADR-008 : Un scénario BDD par ability, Vitest sans isolation ni mock](./0008-strategie-de-tests.md)
- [`AGENTS.md`](../../AGENTS.md) — section « Telemetry »
- [Guide d'observabilité](../exploitation/observabilite.md)
- [`.claude/conventions/feature-architecture.md`](../../.claude/conventions/feature-architecture.md)
  — conventions d'architecture des features

### Historique

- 2026-11-17, Marc Gavanier : rédaction de l'ADR a posteriori, d'après
  l'historique git.
- 2026-11-25, Marc Gavanier : révision, plus de mesure de durée dans les
  features.
- 2026-12-18, Marc Gavanier : révision, plus de signalement depuis les
  previews ; journal structuré des server actions et des jobs, identifiant
  de requête.
- 2026-12-18, Marc Gavanier : révision, rapports de la politique de
  sécurité du contenu et politique stricte en rapport.
- 2026-12-18, Marc Gavanier : révision, mesure des usages par des
  événements fermés.
