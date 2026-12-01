# Fonctionnalité: Champs à envoyer à l’usager externe

> Quand un médiateur demande un rendez-vous pour un bénéficiaire déjà lié à un
> usager de RDV Service Public, La Coop envoie à RDV les champs de la fiche qui
> diffèrent de l’usager, comparés après les normalisations de La Coop.

## Règle: Seuls partent les champs que la fiche porte de différent

### Scénario: Téléphone changé dans la fiche

* Étant donné une fiche à envoyer au téléphone "+33622222222"
* Quand je cherche ce qu’il faut envoyer à l’usager au téléphone "06 11 11 11 11"
* Alors il faut envoyer le téléphone "+33622222222"

### Scénario: Même téléphone écrit autrement

* Étant donné une fiche à envoyer au téléphone "+33611111111"
* Quand je cherche ce qu’il faut envoyer à l’usager au téléphone "06 11 11 11 11"
* Alors il n’y a rien à envoyer

## Règle: Un médiateur n’envoie que ce que portent ses propres fiches

### Scénario: Fiche d’un autre médiateur

* Étant donné une fiche à envoyer au téléphone "+33622222222"
* Quand un autre médiateur cherche ce qu’il faut envoyer à l’usager au téléphone "06 11 11 11 11"
* Alors il n’y a rien à envoyer

## Règle: Un nom altéré et une fiche d’usager supprimé ne partent jamais

### Scénario: Prénom altéré dans la fiche

* Étant donné une fiche à envoyer au prénom "Jean (1952)"
* Quand je cherche ce qu’il faut envoyer à l’usager au téléphone "06 11 11 11 11"
* Alors il n’y a rien à envoyer

### Scénario: Fiche d’usager supprimé

* Étant donné une fiche à envoyer au prénom "Usager supprimé"
* Quand je cherche ce qu’il faut envoyer à l’usager au téléphone "06 11 11 11 11"
* Alors il n’y a rien à envoyer
