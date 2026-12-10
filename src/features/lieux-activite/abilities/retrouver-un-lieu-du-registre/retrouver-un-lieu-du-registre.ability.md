# Fonctionnalité: Retrouver un lieu de la Coop depuis le registre

> La cartographie nationale désigne un lieu par son identifiant au registre de
> l'Entrepôt, la Coop par le sien. Qui vient de la cartographie modifier un lieu
> doit arriver sur la fiche de ce lieu dans la Coop.

## Règle: Un lieu de la Coop inscrit au registre se retrouve par son identifiant

### Scénario: Un lieu inscrit au registre est retrouvé

* Étant donné un médiateur qui exerce dans un lieu
* Et MIN a publié ce lieu au registre
* Quand on cherche ce lieu par son identifiant au registre
* Alors ce lieu est retrouvé dans le département 51

### Scénario: Le lieu est retrouvé dans le département que lui donne le registre

* Étant donné un médiateur qui exerce dans un lieu
* Et MIN a déplacé ce lieu au registre, à La Rochelle
* Quand on cherche ce lieu par son identifiant au registre
* Alors ce lieu est retrouvé dans le département 17

## Règle: Un lieu que la Coop ne connaît pas, ou plus, n'est pas retrouvé

### Scénario: Un lieu supprimé de la Coop n'est pas retrouvé

* Étant donné un médiateur qui exerce dans un lieu
* Et MIN a publié ce lieu au registre
* Et ce lieu est supprimé
* Quand on cherche ce lieu par son identifiant au registre
* Alors aucun lieu de la Coop n'est retrouvé

### Scénario: Un lieu retiré du registre n'est pas retrouvé

* Étant donné un médiateur qui exerce dans un lieu
* Et MIN a publié ce lieu au registre
* Et ce lieu est retiré du registre
* Quand on cherche ce lieu par son identifiant au registre
* Alors aucun lieu de la Coop n'est retrouvé

### Scénario: Un lieu du registre sans lieu de la Coop n'est pas retrouvé

* Étant donné un médiateur qui exerce dans un lieu
* Et MIN a publié ce lieu au registre
* Et le registre ne relie plus ce lieu à la Coop
* Quand on cherche ce lieu par son identifiant au registre
* Alors aucun lieu de la Coop n'est retrouvé
