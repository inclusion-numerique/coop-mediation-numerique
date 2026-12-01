# Fonctionnalité: Garder les tags d'une équipe quittée

> Un médiateur ne voit que les tags des équipes dont il est membre. En quittant
> une équipe, il perdrait le vocabulaire qu'il employait chaque jour, et ses
> comptes rendus porteraient des tags qu'il ne peut plus choisir. Chaque tag de
> l'équipe qu'il a employé devient donc un tag personnel, et ses activités
> passent sur ce tag.

## Règle: Les tags d'équipe employés par le partant deviennent ses tags personnels

### Scénario: Le partant reçoit une copie des tags d'équipe qu'il a employés

* Étant donné un médiateur parti d'une équipe dont il a employé un tag
* Quand on lui fait garder les tags de cette équipe
* Alors il possède un tag personnel du même nom
* Et son activité porte ce tag personnel

### Scénario: Un tag personnel du même nom est repris plutôt que dupliqué

* Étant donné un médiateur parti d'une équipe dont il a employé un tag qu'il possède aussi en personnel
* Quand on lui fait garder les tags de cette équipe
* Alors il possède un seul tag personnel de ce nom
* Et son activité porte ce tag personnel

### Scénario: Les activités des autres membres gardent le tag d'équipe

* Étant donné un médiateur parti d'une équipe dont un autre membre emploie aussi le tag
* Quand on lui fait garder les tags de cette équipe
* Alors l'activité de l'autre membre porte toujours le tag d'équipe
* Et le tag d'équipe n'est pas supprimé

### Scénario: Un tag d'équipe qu'il n'a jamais employé n'est pas copié

* Étant donné un médiateur parti d'une équipe dont il n'a employé aucun tag
* Quand on lui fait garder les tags de cette équipe
* Alors il ne possède aucun tag personnel

## Règle: Rien n'est copié tant que le médiateur voit encore les tags de l'équipe

> Un tag supprimé par l'équipe ne revit pas chez le partant. Un médiateur
> toujours membre, ou qui coordonne lui-même l'équipe, voit encore ses tags :
> les copier les doublerait.

### Scénario: Un tag d'équipe supprimé n'est pas copié

* Étant donné un médiateur parti d'une équipe dont il a employé un tag depuis supprimé
* Quand on lui fait garder les tags de cette équipe
* Alors il ne possède aucun tag personnel

### Scénario: Un médiateur toujours membre ne reçoit aucune copie

* Étant donné un médiateur toujours membre d'une équipe dont il a employé un tag
* Quand on lui fait garder les tags de cette équipe
* Alors il ne possède aucun tag personnel

### Scénario: Le coordinateur qui quitte sa propre équipe ne reçoit aucune copie

* Étant donné un coordinateur parti de sa propre équipe dont il a employé un tag
* Quand on lui fait garder les tags de cette équipe
* Alors il ne possède aucun tag personnel
