# Fonctionnalité: Quitter une équipe

## Règle: Un médiateur quitte l'équipe dont il est membre, et son passage reste archivé

### Scénario: Un membre quitte son équipe

* Étant donné un médiateur membre d'une équipe
* Quand ce médiateur quitte l'équipe
* Alors le départ réussit
* Et son adhésion est archivée

### Scénario: Un ancien membre revenu quitte de nouveau l'équipe

> Seule l'adhésion en cours est archivée : une ancienne adhésion garde la date
> de son propre départ.

* Étant donné un médiateur revenu dans une équipe qu'il avait déjà quittée
* Quand ce médiateur quitte l'équipe
* Alors le départ réussit
* Et il n'a plus aucune adhésion active à cette équipe
* Et son ancienne adhésion garde sa date de départ

### Scénario: Un médiateur qui n'est pas membre ne peut pas quitter l'équipe

* Étant donné un médiateur qui a déjà quitté une équipe
* Quand ce médiateur quitte l'équipe
* Alors le départ est refusé

## Règle: Le coordinateur de l'équipe est prévenu du départ d'un membre

> Seul le départ décidé par le médiateur lui-même prévient le coordinateur :
> quand c'est le coordinateur qui retire un membre, il le sait déjà. Si l'envoi
> échoue, le départ reste enregistré et l'échec est signalé.

### Scénario: Le coordinateur apprend qui a quitté son équipe, et quand

* Étant donné un médiateur membre d'une équipe
* Quand ce médiateur quitte l'équipe
* Alors le coordinateur de l'équipe est prévenu de son départ

### Scénario: Un départ refusé ne prévient personne

* Étant donné un médiateur qui a déjà quitté une équipe
* Quand ce médiateur quitte l'équipe
* Alors personne n'est prévenu du départ

### Scénario: Un coordinateur qui quitte sa propre équipe n'est pas prévenu

* Étant donné un coordinateur membre de sa propre équipe
* Quand ce médiateur quitte l'équipe
* Alors le départ réussit
* Et personne n'est prévenu du départ
