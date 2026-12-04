# Fonctionnalité: Savoir si la structure employeuse doit être confirmée après une rupture de contrat

> Après la rupture d'un contrat de conseiller numérique, la structure employeuse
> d'une personne est l'organisation de son compte ProConnect. La Coop lui
> demande de la confirmer, tant qu'elle ne l'a pas fait depuis la rupture.

## Règle: Une confirmation est attendue après une rupture passée, sans contrat actif, tant que la structure n'a pas été confirmée depuis

### Scénario: La structure déclarée par ProConnect après la rupture est à confirmer

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Alors la structure à confirmer est "Structure ProConnect"

### Scénario: Sans structure déclarée, la confirmation attend une organisation ProConnect

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Alors une confirmation est attendue sans structure à présenter

### Scénario: Une structure confirmée depuis la rupture n'est plus demandée

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Et cet ex-conseiller a confirmé sa structure le 10/11/2026
* Alors aucune confirmation de structure n'est attendue

### Scénario: Un conseiller réembauché n'a rien à confirmer

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller réembauché chez "Nouvelle structure du dispositif" le 15/11/2026
* Alors aucune confirmation de structure n'est attendue

## Règle: La structure déclarée après la rupture passe devant l'affectation du dispositif

### Scénario: Une affectation du dispositif restée active ne masque pas la structure déclarée depuis la rupture

* Étant donné un ex-conseiller dont le contrat chez "Structure du contrat" a été rompu le 31/10/2026
* Et cet ex-conseiller toujours affecté par le dispositif à "Structure du contrat"
* Et cet ex-conseiller rattaché par ProConnect à "Structure ProConnect" le 05/11/2026
* Alors la structure à confirmer est "Structure ProConnect"
