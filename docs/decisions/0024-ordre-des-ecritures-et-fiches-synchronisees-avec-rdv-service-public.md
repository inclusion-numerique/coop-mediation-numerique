---
status: "accepted"
date: 2026-11-30
decision-makers:
  - Marc Gavanier
---

# Ordre des écritures et fiches synchronisées avec RDV Service Public

## Context and Problem Statement

L'[ADR-001](./0001-integration-rdv-service-public.md) fait copier par La Coop,
dans sa base, les données de RDV Service Public dont elle a besoin. Deux voies
écrivent dans cette copie : les notifications que RDV envoie à chaque
changement, et les passes de synchronisation qui relisent l'API pour rattraper
ce qu'une notification aurait manqué.

Les deux voies écrivaient l'état complet sans se demander s'il était plus
récent que celui déjà en base. Une passe qui avait lu l'API avant une
notification écrasait ensuite l'état plus frais qu'elle avait apporté,
supprimait comme disparu un rendez-vous créé entre-temps, et recréait un
rendez-vous ou un usager que RDV venait de supprimer ; pour un usager effacé au
titre du RGPD, la fiche bénéficiaire reconstituée reprenait son identité.

RDV n'expose aucune date de modification sur ses rendez-vous ni sur ses
usagers. Une notification porte en revanche l'instant où RDV a lu l'état
qu'elle envoie, et l'instant de la modification qui l'a déclenchée.

Côté fiches bénéficiaires, la Coop ne faisait que compléter les champs vides à
partir de l'usager RDV lié, et ne transmettait à RDV que l'identifiant d'un
usager déjà lié. Une correction faite d'un côté n'arrivait jamais de l'autre :
sur une copie de la production, 30 103 fiches liées, dont plus de 3 000
divergeaient de leur usager sur l'identité, le téléphone, l'e-mail ou l'année
de naissance.

Enfin, l'alarme de dérive de l'administration sonnait à la première passe d'un
compte et à chaque organisation nouvellement rattachée, alors qu'aucune
notification n'avait été perdue.

## Decision Drivers

- Ne jamais remplacer un état par un état plus ancien.
- Ne jamais reconstituer ce que RDV a demandé d'effacer.
- Ne s'appuyer que sur ce que RDV fournit, sans attendre d'évolution de son
  API.
- Qu'une correction faite d'un côté atteigne l'autre, sans écraser une
  correction plus récente faite en face.
- Que la dérive reste une alarme fiable.

## Considered Options

- Dater chaque état et fusionner les fiches à trois voies
- Faire foi à celui qui prend le rendez-vous
- Dater chaque champ de la fiche
- Aligner les écarts accumulés en donnant raison au plus récent
- Verrouiller le compte pendant une passe
- Supprimer logiquement plutôt que physiquement

## Decision Outcome

Option retenue : « Dater chaque état et fusionner les fiches à trois voies »,
parce qu'elle n'utilise que les horloges que RDV fournit, ne perd aucune
correction plus récente, et laisse les lectures existantes intactes.

### Chaque ligne copiée porte l'instant de l'état qu'elle reflète

Rendez-vous, usagers, lieux et motifs gardent l'instant de l'état de RDV qu'ils
reflètent. Une notification est datée de l'instant où RDV a lu l'état envoyé,
à défaut de l'instant de la modification ; sans aucune date, elle est ignorée
et la passe suivante la rattrape. Une passe est datée de son début, moins une
marge qui couvre le décalage des horloges : elle se croit plus ancienne qu'elle
ne l'est, et cède donc devant une notification plutôt que l'inverse. Une ligne
copiée avant cette décision a un âge inconnu, plus ancien que tout.

Une écriture plus ancienne que l'état enregistré est ignorée, par la décision
du domaine et par une condition en base qui couvre une écriture concurrente.
Une passe ne supprime pas un rendez-vous plus récent qu'elle.

### Une suppression laisse une trace

Chaque suppression notifiée par RDV laisse une trace : le modèle, l'identifiant
et la date, sans donnée personnelle. Une passe ne recrée pas ce qui a été
supprimé après sa date. La trace ne sert que le temps d'une passe ; elle est
purgée au bout d'une journée.

### Une passe laisse de côté ce qui vient d'être écrit

Une passe ne met pas à jour, ne supprime pas et ne rapproche pas une ligne
écrite depuis quelques minutes, par une notification ou par une autre passe.
Ces lignes sont comptées à part, hors dérive. Deux passes lancées à quelques
secondes d'écart ne refont ainsi pas le même travail, sans verrou à tenir.

### La dérive ne compte que ce que les notifications ont manqué

La première passe réussie d'un compte, et les créations qui viennent d'une
organisation rattachée pendant la passe, sont un import initial : elles ne
comptent pas comme dérive. Les écrans se rafraîchissent sur les changements
appliqués, et non plus sur la dérive.

### Les fiches se synchronisent champ par champ, à trois voies

La référence est le dernier état de l'usager que La Coop connaissait. Un champ
que seul RDV a changé est repris dans la fiche ; un champ que seule La Coop a
changé est envoyé à RDV à la prochaine demande de rendez-vous ; un champ changé
des deux côtés revient à la modification la plus récente, et à La Coop quand une
passe ne connaît pas la date de modification. Les deux côtés sont comparés
après les normalisations de La Coop.

Une valeur vide ne vide jamais l'autre côté. L'année de naissance ne va que de
RDV vers La Coop, qui ne connaît pas le jour. Le téléphone et l'e-mail d'un
proche, souvent ceux de son responsable, ne sont pas synchronisés.

La Coop envoie ses changements en modifiant l'usager existant, et jamais en
désignant l'usager par une référence externe : RDV créerait un doublon pour
chaque usager lié avant que La Coop envoie de telles références. L'e-mail part
seul et en dernier, parce que RDV refuse de modifier celui d'un usager déjà
connecté. Aucun refus ne bloque la demande de rendez-vous ; le médiateur en
est prévenu.

### Un nom altéré ne remplace jamais un nom fiable

Un nom ou un prénom qui porte une civilité, un chiffre, une étoile, une
parenthèse, un point d'interrogation, une seule lettre ou un bouche-trou est
altéré. Il ne remplace jamais un nom fiable, de quelque côté qu'il vienne, et
cède devant lui sans que les dates comptent. Une fiche d'usager supprimé ne
change jamais et n'envoie rien à RDV.

### Les écarts accumulés ne sont corrigés que s'ils sont manifestes

RDV ne date pas les modifications de ses usagers : rien ne dit lequel des deux
côtés d'un écart accumulé avant cette décision est le bon. L'alignement, simulé
avant d'être appliqué, ne corrige donc dans les fiches que les valeurs vides ou
altérées face à une valeur fiable de RDV. Les autres écarts partent vers RDV à
la prochaine demande de rendez-vous, quand le médiateur a la fiche sous les
yeux.

### Consequences

- Good, because une notification et une passe peuvent se croiser sans perte,
  et un effacement demandé par RDV n'est jamais annulé en silence.
- Good, because une correction faite dans La Coop ou dans RDV atteint l'autre
  côté, sans écraser une correction plus récente.
- Good, because l'alarme de dérive ne sonne plus que pour des notifications
  perdues.
- Bad, because une fiche modifiée garde une seule date pour tous ses champs :
  dans un conflit, c'est la fiche entière qui est datée, pas le champ.
- Bad, because deux passes vraiment simultanées peuvent encore rapprocher le
  même usager deux fois et créer deux fiches ; seule une contrainte d'unicité,
  précédée de la fusion des doublons existants, le fermerait. Cible à
  atteindre, ticket à ouvrir.
- Bad, because un usager connecté par FranceConnect garde chez RDV son prénom
  et sa date de naissance certifiés, que La Coop ne peut pas corriger.
- Bad, because un écart accumulé entre deux valeurs fiables donne raison à
  La Coop, même quand la correction avait été faite chez RDV.
- Neutral, because les compteurs du journal de synchronisation retrouvent le
  total par modèle, et y ajoutent les lignes laissées de côté.

### Confirmation

Les abilities de réception des notifications, de synchronisation, de prise de
rendez-vous, de mise à jour, d'envoi et d'alignement des fiches décrivent
chaque règle ; leurs scénarios les jouent sur une base réelle.

## Pros and Cons of the Options

### Faire foi à celui qui prend le rendez-vous

La lecture littérale du besoin : la Coop pousse ses données quand elle prend
le rendez-vous, RDV écrase la fiche quand il le prend. Il faut savoir de quelle
demande vient chaque rendez-vous, ce que la notification ne dit pas, et une
demande prise depuis la Coop écrase une correction plus récente faite chez RDV.

### Dater chaque champ de la fiche

Lèverait la limite de la date unique de la fiche, au prix d'une date par champ
à tenir dans le schéma et dans chaque écriture de la fiche. La fusion à trois
voies obtient le même résultat dès qu'un seul côté a changé un champ.

### Aligner les écarts accumulés en donnant raison au plus récent

RDV ne date pas les modifications de ses usagers ; la seule date disponible
est celle de la dernière relecture par La Coop, qu'une passe renouvelle même
sans changement. Elle aurait donné raison à RDV contre presque toute fiche
ancienne, y compris contre un nom fiable face à un nom altéré.

### Verrouiller le compte pendant une passe

Un bail sur le compte empêcherait deux passes de se croiser, mais ni une
notification et une passe, ni les doublons de fiches que seule une contrainte
d'unicité évite. Il ajoute un cycle prise, libération et expiration à tenir
pour chaque déclencheur.

### Supprimer logiquement plutôt que physiquement

Garder la ligne supprimée avec sa date servirait de trace, mais obligerait
chaque lecture à filtrer les lignes supprimées, effacer à la main les données
personnelles d'un effacement RGPD, et revoir les liens et les cascades.

## More Information

### Où trouver le détail

- [Recevoir une notification de rendez-vous](../../src/features/rdvsp/abilities/recevoir-webhook-rdv/recevoir-webhook-rdv.ability.md)
- [Recevoir une notification d'usager](../../src/features/rdvsp/abilities/recevoir-webhook-usager/recevoir-webhook-usager.ability.md)
- [Synchroniser les rendez-vous](../../src/features/rdvsp/abilities/synchroniser-rdvs/synchroniser-rdvs.ability.md)
- [Synchroniser un compte](../../src/features/rdvsp/abilities/synchroniser-compte-rdv/synchroniser-compte-rdv.ability.md)
- [Synchroniser tous les comptes](../../src/features/rdvsp/abilities/synchroniser-tous-les-comptes-rdv/synchroniser-tous-les-comptes-rdv.ability.md)
- [Prendre un rendez-vous](../../src/features/rdvsp/abilities/prendre-rendez-vous/prendre-rendez-vous.ability.md)
- [Mettre à jour les fiches liées](../../src/features/beneficiaire/abilities/mettre-a-jour-les-fiches-liees/mettre-a-jour-les-fiches-liees.ability.md)
- [Champs à envoyer à l'usager](../../src/features/beneficiaire/abilities/champs-a-envoyer-a-l-usager-externe/champs-a-envoyer-a-l-usager-externe.ability.md)
- [Aligner les fiches liées](../../src/features/beneficiaire/abilities/aligner-les-fiches-liees/aligner-les-fiches-liees.ability.md)

### Références

- [ADR-001](./0001-integration-rdv-service-public.md) : intégration avec RDV
  Service Public.
- Code source de RDV Service Public, pour l'en-tête des notifications, la
  mise à jour d'un usager et les champs figés par FranceConnect :
  <https://github.com/betagouv/rdv-service-public>

### Historique

- 2026-11-30, Marc Gavanier : rédaction initiale de l'ADR.
