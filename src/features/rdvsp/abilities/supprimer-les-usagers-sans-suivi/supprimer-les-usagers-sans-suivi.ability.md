# Fonctionnalité: Supprimer les usagers RDV sans suivi

> La Coop garde une copie des usagers de RDV Service Public, avec leur identité.
> Quand plus aucun bénéficiaire, aucun rendez-vous ni aucun proche ne s'y
> rattache, cette copie ne sert plus à personne : elle est supprimée. Rien ne
> change chez RDV Service Public, et la copie est recréée si la personne reprend
> rendez-vous.

Les scénarios se déroulent le 15/12/2026.

## Règle: Une copie que plus rien ne rattache est supprimée

### Scénario: Un usager sans bénéficiaire, sans rendez-vous et sans proche

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Quand les usagers RDV sans suivi sont supprimés
* Alors la copie de cet usager RDV est supprimée

## Règle: Une copie qui sert encore est conservée

### Scénario: Un usager rattaché à un bénéficiaire

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Et un médiateur suit cet usager RDV comme bénéficiaire
* Quand les usagers RDV sans suivi sont supprimés
* Alors la copie de cet usager RDV est conservée

### Scénario: Un usager qui a un rendez-vous

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Et cet usager RDV participe à un rendez-vous
* Quand les usagers RDV sans suivi sont supprimés
* Alors la copie de cet usager RDV est conservée

### Scénario: Un usager responsable d'un proche

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Et cet usager RDV est responsable d'un proche
* Quand les usagers RDV sans suivi sont supprimés
* Alors la copie de cet usager RDV est conservée

## Règle: Une copie relue depuis moins d'un jour est conservée

> La synchronisation enregistre les usagers avant leurs rendez-vous : une copie
> toute récente peut attendre le sien.

### Scénario: Un usager relu quelques heures plus tôt

* Étant donné un usager RDV sans suivi, relu le 15/12/2026
* Quand les usagers RDV sans suivi sont supprimés
* Alors la copie de cet usager RDV est conservée

## Règle: Un usager rattaché entre-temps n'est pas supprimé

### Scénario: Un médiateur suit l'usager après la recherche

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Quand un médiateur suit cet usager RDV entre la recherche et la suppression
* Alors la copie de cet usager RDV est conservée

## Règle: Une simulation ne supprime rien

### Scénario: La simulation signale l'usager sans le supprimer

* Étant donné un usager RDV sans suivi, relu le 01/12/2026
* Quand la suppression des usagers RDV sans suivi est simulée
* Alors cet usager RDV est signalé comme à supprimer
* Et la copie de cet usager RDV est conservée
