# Fonctionnalité: Exporter les membres d'une équipe

## Règle: L'export reprend les membres filtrés, avec leur statut

### Scénario: Le coordinateur exporte les archives de son équipe

* Étant donné un coordinateur dont l'équipe compte un membre actif et un ancien membre
* Quand le coordinateur exporte les archives de son équipe
* Alors l'export compte 1 membre
* Et ce membre exporté est un ancien membre

## Règle: Seuls les membres actifs, le coordinateur et les administrateurs exportent une équipe

### Scénario: Le coordinateur d'une autre équipe ne peut pas l'exporter

* Étant donné un coordinateur dont l'équipe compte un membre actif et un ancien membre
* Quand le coordinateur d'une autre équipe exporte cette équipe
* Alors l'export est refusé

## Règle: Le téléphone n'est exporté que pour les membres actuels

> Une personne seulement invitée n'a rien accepté, et un ancien membre a quitté
> l'équipe : l'export ne livre ni leur téléphone, ni leur employeuse, ni leur
> contrat.

### Scénario: Une personne seulement invitée est exportée sans son téléphone

* Étant donné un coordinateur qui a invité un médiateur inscrit dont le téléphone est connu
* Quand le coordinateur exporte les invitations de son équipe
* Alors l'export compte 1 membre
* Et ce membre exporté n'a pas de téléphone
