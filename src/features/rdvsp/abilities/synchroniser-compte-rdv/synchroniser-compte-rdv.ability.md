# Fonctionnalité: Synchroniser un compte RDV Service Public

L’ability enchaîne trois réconciliations et tient la trace de la passe. Les
réconciliations elles-mêmes ont leurs propres scénarios ; ce qui est éprouvé ici
est l’enchaînement — son ordre, son arrêt au premier échec, et ce qu’il consigne.

## Règle: Les trois réconciliations s’enchaînent dans l’ordre

L’ordre n’est pas indifférent : les organisations d’abord, dont les rendez-vous
dépendent ; les rendez-vous ensuite, qui amènent motifs, lieux et usagers ; les
webhooks en dernier, pour que les notifications reprennent sur un état à jour.

### Scénario: Passe complète

* Étant donné un compte RDV à réconcilier
* Et une passe déjà réussie pour ce compte
* Quand je synchronise tout le compte
* Alors le journal de la passe retrace "réconciliation des organisations"
* Et le journal de la passe retrace "réconciliation des rendez-vous"
* Et le journal de la passe s’arrête sur "webhooks installés"
* Et la passe rend une dérive de 3
* Et le journal de la passe est clôturé sans erreur
* Et le journal de la passe s’ouvre à l’instant de la passe
* Et le journal de la passe consigne une portée complète

### Scénario: Les organisations échouent

* Étant donné un compte RDV à réconcilier
* Et la réconciliation des organisations échoue
* Quand je synchronise tout le compte
* Alors la passe de synchronisation échoue
* Et le journal de la passe s’arrête sur "réconciliation des organisations"
* Et le journal de la passe porte une erreur

### Scénario: Les rendez-vous échouent

* Étant donné un compte RDV à réconcilier
* Et la réconciliation des rendez-vous échoue
* Quand je synchronise tout le compte
* Alors la passe de synchronisation échoue
* Et le journal de la passe s’arrête sur "réconciliation des rendez-vous"
* Et le journal de la passe porte une erreur

### Scénario: Une réconciliation lève

Une exception ne doit pas emporter la trace : c’est elle que l’administration
lit quand un compte cesse de se synchroniser.

* Étant donné un compte RDV à réconcilier
* Et la réconciliation des rendez-vous lève une exception
* Quand je synchronise tout le compte
* Alors la passe de synchronisation échoue
* Et le journal de la passe porte une erreur

## Règle: La première passe réussie d’un compte ne signale aucune dérive

La première passe importe tout ce que le compte détient chez RDV Service Public
dans une base locale qui n’en a rien : ce n’est pas une notification perdue.
Une passe qui suit un échec reste la première tant qu’aucune n’a réussi. Les
écrans, eux, se rafraîchissent sur ce que la passe a changé.

### Scénario: Première passe d’un compte

* Étant donné un compte RDV à réconcilier
* Quand je synchronise tout le compte
* Alors la passe rend une dérive de 0
* Et la passe rend 3 changements

### Scénario: Passe qui suit une passe en échec

* Étant donné un compte RDV à réconcilier
* Et une passe en échec pour ce compte
* Quand je synchronise tout le compte
* Alors la passe rend une dérive de 0

## Règle: Le journal compte, pour chaque modèle, ce que RDV Service Public contient

Ce que contient RDV Service Public à la fin de la passe : ce qui était déjà à jour,
ce qui a été créé ou mis à jour, et ce que la passe a laissé de côté parce
qu’une écriture plus récente l’avait précédée.

### Scénario: Passe qui laisse des rendez-vous de côté

* Étant donné un compte RDV à réconcilier
* Et une réconciliation qui trouve 4 rendez-vous à jour, en met 1 à jour et en laisse 2 de côté
* Quand je synchronise tout le compte
* Alors le journal de la passe compte 7 rendez-vous chez RDV Service Public
* Et le journal de la passe compte 2 rendez-vous ignorés

## Règle: La portée restreint la passe sans la vider

### Scénario: Portée vide

Aucune organisation à rattraper : il n’y a rien à faire, et surtout pas tout.

* Étant donné un compte RDV à réconcilier
* Quand je synchronise une portée vide
* Alors la passe est sans objet
* Et aucun journal de passe n’a été ouvert
* Et la passe rend une dérive de 0

### Scénario: Portée restreinte à quelques organisations

* Étant donné un compte RDV à réconcilier
* Quand je synchronise les organisations "101,102"
* Alors le journal de la passe retrace "organisations non réconciliées (passe restreinte)"
* Et le journal de la passe s’arrête sur "webhooks installés"
* Et le journal de la passe consigne la portée "101,102"

## Règle: Les organisations sans webhook remontent à l’appelant

### Scénario: Une organisation refuse la pose

* Étant donné un compte RDV à réconcilier
* Et RDV Service Public ne renvoie que les organisations "101"
* Et la lecture des webhooks échoue
* Quand je synchronise tout le compte
* Alors la passe signale les organisations sans webhook "101"

## Règle: Les webhooks ne visent que ce que la passe a reçu

Le cache des organisations peut garder une organisation que RDV Service Public
ne renvoie plus : il n’est jamais vidé d’un coup. La pose de webhook, elle, ne
s’adresse qu’aux organisations que la passe vient de recevoir.

### Scénario: Une organisation gardée en cache n’est plus sollicitée

* Étant donné un compte RDV à réconcilier
* Et RDV Service Public ne renvoie que les organisations "101"
* Quand je synchronise tout le compte
* Alors la passe a réconcilié les webhooks des organisations "101"

## Règle: Une organisation qui refuse l’accès est détachée

### Scénario: Refus d’accès pendant un rattrapage

* Étant donné un compte RDV à réconcilier
* Et l’organisation "102" refuse l’accès à ses rendez-vous
* Quand je synchronise les organisations "101,102"
* Alors la passe a détaché les organisations "102"
* Et la passe a réconcilié les webhooks des organisations "101"
* Et le journal de la passe est clôturé sans erreur

### Scénario: Aucun refus, aucun détachement

* Étant donné un compte RDV à réconcilier
* Quand je synchronise les organisations "101,102"
* Alors la passe n’a détaché aucune organisation

## Règle: Un compte tenu par un utilisateur sans médiateur ne réconcilie aucun rendez-vous

Un compte RDV relié pour une démonstration revient à l'administrateur qui l'a
relié quand un autre administrateur prend le compte de test. Sans médiateur, il
n'y a ni bénéficiaire à rapprocher ni rendez-vous à importer : la passe réussit
sans toucher aux rendez-vous.

### Scénario: Compte RDV rendu à un administrateur

* Étant donné un compte RDV à réconcilier
* Et une passe déjà réussie pour ce compte
* Et la réconciliation des rendez-vous échoue
* Quand je synchronise tout le compte d’un administrateur sans médiateur
* Alors la passe de synchronisation réussit
