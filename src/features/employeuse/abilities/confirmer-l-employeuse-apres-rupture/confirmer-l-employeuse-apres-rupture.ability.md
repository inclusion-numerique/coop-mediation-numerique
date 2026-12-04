# Fonctionnalité: Confirmer sa structure employeuse après une rupture de contrat

> Après la rupture de son contrat, une personne confirme la structure que
> ProConnect a rattachée à son compte. Ses activités saisies du lendemain de la
> rupture au jour de la confirmation sont alors réattribuées à cette structure,
> comme le décrit la réattribution des activités.

## Règle: Confirmer la structure lui réattribue les activités saisies du lendemain de la rupture au jour de la confirmation

### Scénario: La confirmation réattribue la période qui suit la rupture

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Quand il confirme "Structure ProConnect" le 04/12/2026
* Alors la réattribution de ses activités du 01/11/2026 au 04/12/2026 à "Structure ProConnect" est demandée
* Et aucune confirmation de structure n'est attendue

## Règle: La confirmation n'est acceptée qu'une fois, pour la structure présentée

### Scénario: Une seconde confirmation est refusée

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Quand il confirme "Structure ProConnect" le 04/12/2026
* Et il confirme "Structure ProConnect" le 04/12/2026
* Alors sa confirmation est refusée : "AucuneConfirmationAttendue"

### Scénario: Une structure qui n'est plus celle de ProConnect est refusée

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Quand il confirme "Structure du contrat" le 04/12/2026
* Alors sa confirmation est refusée : "EmployeuseChangee"
