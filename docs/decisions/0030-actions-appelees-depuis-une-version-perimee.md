---
status: "accepted"
date: 2026-12-18
decision-makers:
  - Marc Gavanier
---

# Une action appelée depuis une version périmée invite à recharger la page

## Context and Problem Statement

Chaque déploiement change les identifiants des server actions. Une page
ouverte avant le déploiement garde les anciens identifiants : quand la
personne envoie son formulaire, le serveur ne reconnaît plus l'action et Next
lève une erreur dans le navigateur. Sur trente jours, ces erreurs formaient
931 des 1 780 erreurs reçues par la télémétrie, presque toutes sur la saisie
d'un accompagnement individuel ou d'un atelier collectif, c'est-à-dire après
une longue saisie.

L'[ADR-028](./0028-echecs-des-actions-en-vocabulaire-ferme.md) a fait d'un
appel rejeté un échec « serveur injoignable ». L'erreur ne remonte plus, mais
la phrase invite à vérifier sa connexion et à réessayer, ce qui échoue à
chaque fois : seul un rechargement de la page répare la situation.

Next prévoit pour ce décalage de version un identifiant de déploiement, qui
force un rechargement complet lors d'une navigation entre deux versions, et
une clé de chiffrement des actions fournie au build, qui rend leurs
identifiants stables d'un build à l'autre.

## Decision Drivers

- Ne jamais perdre en silence la saisie ou l'action de la personne.
- Dire ce qui se passe et le seul geste qui répare, plutôt qu'une panne.
- Réserver la télémétrie aux défauts : un déploiement n'en est pas un.
- Appliquer le mécanisme prévu par Next plutôt qu'un contournement.

## Considered Options

- Identifiant de déploiement, échec dédié et clé de chiffrement stable
- Recharger la page dès que l'action est inconnue du serveur
- Servir l'ancienne version aux pages ouvertes avant le déploiement

## Decision Outcome

Option retenue : « Identifiant de déploiement, échec dédié et clé de
chiffrement stable », parce qu'elle reprend les mécanismes de Next, laisse la
saisie à l'écran et dit à la personne quoi faire.

### Chaque build porte l'identifiant de son déploiement

Le build reçoit l'identifiant du commit déployé. Une navigation entre une
page d'une version et un serveur d'une autre devient un rechargement complet,
qui ramène la page à la version servie.

### Une action inconnue du serveur devient un échec transverse dédié

Une action que le serveur ne reconnaît plus rend un code transverse propre au
décalage de version, distinct du serveur injoignable. Sa phrase dit que le
service a été mis à jour et invite à recharger la page, après avoir copié sa
saisie si besoin. Le formulaire garde sa saisie à l'écran. Cet échec n'est pas
signalé à la télémétrie : il est la conséquence attendue d'un déploiement.

### La clé de chiffrement des actions est fournie au build

Une clé de chiffrement fournie au build garde les identifiants des actions
d'un déploiement à l'autre tant qu'une action ne change ni de module ni de
nom. Une page ouverte avant un déploiement qui ne touche pas à l'action reste
donc utilisable. Le build refuse une clé qui n'a pas la forme d'une clé AES
en base64. La clé vit dans le coffre des secrets, qui ne la contient pas
encore. Cible à atteindre, ticket à ouvrir.

### Consequences

- Good, because la personne sait pourquoi l'envoi échoue et comment
  continuer, et sa saisie reste à l'écran.
- Good, because la télémétrie ne reçoit plus la moitié de ses erreurs d'un
  événement qui n'est pas un défaut.
- Good, because une navigation après un déploiement charge la nouvelle
  version au lieu d'échouer.
- Bad, because la saisie n'est pas reprise après le rechargement : la
  personne doit la copier elle-même.
- Bad, because une clé stable n'est plus renouvelée à chaque build : sa
  rotation devient un geste à faire, qui change les identifiants des actions.

### Confirmation

Les tests du repli réseau vérifient qu'une action inconnue du serveur rend le
code dédié. Une story d'interaction envoie un accompagnement individuel à un
serveur mis à jour et vérifie la phrase et la saisie conservée. Le schéma de
l'environnement de l'outillage refuse une clé mal formée.

## Pros and Cons of the Options

### Recharger la page dès que l'action est inconnue du serveur

Le rechargement réparerait la page sans un clic, mais effacerait la saisie
sans prévenir, au moment même où la personne croit l'enregistrer.

### Servir l'ancienne version aux pages ouvertes avant le déploiement

Garder chaque version en service et router les appels selon leur
identifiant de déploiement supprimerait le décalage. Next ne fait pas ce
routage : il revient à l'hébergement, et le nôtre ne le propose pas.

## More Information

### Où trouver le détail

- [Saisir un accompagnement individuel](../../src/features/activites/abilities/enregistrer-un-accompagnement-individuel/enregistrer-un-accompagnement-individuel.ability.md),
  dont la page montre l'échec après une mise à jour.

### Références

- [ADR-028](./0028-echecs-des-actions-en-vocabulaire-ferme.md) : échecs des
  actions en vocabulaire fermé, que cet ADR complète.
- [Next.js, décalage de version](https://nextjs.org/docs/app/guides/self-hosting#version-skew)
- [Next.js, clé de chiffrement des actions](https://nextjs.org/docs/app/guides/data-security#overwriting-encryption-keys-advanced)

### Historique

- 2026-12-18, Marc Gavanier : rédaction initiale de l'ADR.
