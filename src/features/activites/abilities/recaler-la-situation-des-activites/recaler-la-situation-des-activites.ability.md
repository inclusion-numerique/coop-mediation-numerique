# Fonctionnalité: Recaler la situation des activités

Une activité fige, à sa date, l'employeuse du médiateur et son statut de
conseiller numérique. Les ruptures de contrat sont notifiées par les structures
avec retard et rétroactivement : chaque nuit, les activités des médiateurs dont
l'emploi a changé sont recalées sur leurs contrats.

## Règle: Une activité couverte par un contrat est comptée pour le dispositif, chez l'employeuse du contrat

### Scénario: Un contrat enregistré après coup rattache les activités à son employeuse

* Étant donné un médiateur dont l'activité du "2026-03-01" est hors du dispositif, chez "Employeuse déclarée"
* Et ce médiateur sous contrat chez "Employeuse du contrat" depuis le "2026-01-01"
* Quand je recale la situation des activités pour la première fois
* Alors l'activité du "2026-03-01" est comptée pour le dispositif, chez "Employeuse du contrat"

## Règle: Hors contrat, l'activité n'est plus comptée pour le dispositif et garde son employeuse

### Scénario: Une rupture notifiée après coup

* Étant donné un médiateur dont l'activité du "2026-03-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et ce médiateur dont l'activité du "2026-06-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et ce médiateur sous contrat chez "Employeuse sortante" du "2025-01-01" à sa rupture le "2026-04-30"
* Quand je recale la situation des activités pour la première fois
* Alors l'activité du "2026-03-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et l'activité du "2026-06-01" est hors du dispositif, chez "Employeuse sortante"

## Règle: Un CRA v1 reste compté pour le dispositif et garde son employeuse

### Scénario: Un CRA v1 importé hors du dispositif

* Étant donné un médiateur dont le CRA v1 du "2022-03-01" est hors du dispositif, chez "Employeuse v1"
* Et ce médiateur sous contrat chez "Employeuse récente" depuis le "2022-01-01"
* Quand je recale la situation des activités pour la première fois
* Alors l'activité du "2022-03-01" est comptée pour le dispositif, chez "Employeuse v1"

## Règle: Après le premier passage, seuls les médiateurs dont l'emploi a changé sont recalés

### Scénario: Un médiateur dont l'emploi n'a pas changé

* Étant donné un médiateur dont l'activité du "2026-06-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et ce médiateur sous contrat chez "Employeuse sortante" du "2025-01-01" à sa rupture le "2026-04-30"
* Quand je recale la situation des activités des médiateurs dont l'emploi a changé depuis la dernière exécution
* Alors l'activité du "2026-06-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et 0 médiateur a été examiné

### Scénario: Un médiateur dont l'emploi a changé

* Étant donné un médiateur dont l'activité du "2026-06-01" est comptée pour le dispositif, chez "Employeuse sortante"
* Et ce médiateur sous contrat chez "Employeuse sortante" du "2025-01-01" à sa rupture le "2026-04-30"
* Et l'emploi de ce médiateur a changé depuis la dernière exécution
* Quand je recale la situation des activités des médiateurs dont l'emploi a changé depuis la dernière exécution
* Alors l'activité du "2026-06-01" est hors du dispositif, chez "Employeuse sortante"
* Et 1 médiateur a été examiné
