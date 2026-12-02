# Fonctionnalité: Consulter la situation d'un utilisateur à une date

Un compte rendu d'activité peut être saisi longtemps après l'intervention : il
doit être rattaché à l'employeuse de l'époque, et compté pour le dispositif
conseiller numérique seulement si l'utilisateur en faisait partie ce jour-là.
Les contrats connus sont ceux du dispositif : être sous contrat à une date,
c'est être conseiller numérique à cette date.

## Règle: Seule la rupture met fin à un contrat

Une date de fin prévue n'est pas fiable : un contrat peut être prolongé sans
qu'elle soit mise à jour. Tant qu'aucune rupture n'est notifiée, le contrat
continue.

### Scénario: Une date couverte par un contrat rompu depuis

* Étant donné un utilisateur employé par "Employeuse de 2025" du "2025-01-01" à sa rupture le "2025-12-31"
* Et ce même utilisateur employé par "Employeuse de 2026" depuis le "2026-01-01"
* Quand je consulte sa situation au "2025-06-01"
* Alors l'employeuse à cette date est "Employeuse de 2025"
* Et il est conseiller numérique à cette date

### Scénario: Un contrat dont la fin prévue est passée sans rupture continue

* Étant donné un utilisateur employé par "Employeuse prolongée" depuis le "2025-01-01", fin prévue le "2025-12-31"
* Quand je consulte sa situation au "2026-06-01"
* Alors l'employeuse à cette date est "Employeuse prolongée"
* Et il est conseiller numérique à cette date

### Plan du scénario: Le premier jour et le jour de la rupture sont couverts

Une activité est rattachée à son jour, consulté à minuit UTC.

* Étant donné un utilisateur avec une affectation active chez "Employeuse déclarée"
* Et ce même utilisateur employé par "Employeuse sortante" du "2025-01-01" à sa rupture le "2025-06-30"
* Quand je consulte sa situation au "<jour>"
* Alors l'employeuse à cette date est "<employeuse>"

#### Exemples:

  | jour       | employeuse          |
  | ---------- | ------------------- |
  | 2024-12-31 | Employeuse déclarée |
  | 2025-01-01 | Employeuse sortante |
  | 2025-06-30 | Employeuse sortante |
  | 2025-07-01 | Employeuse déclarée |

### Scénario: Deux contrats couvrent la même date

Des contrats simultanés chez des structures différentes existent en production :
le plus récemment commencé l'emporte, pour que le rattachement ne dépende pas de
l'ordre dans lequel la base les rend.

* Étant donné un utilisateur employé par "Employeuse historique" depuis le "2025-01-01"
* Et ce même utilisateur employé par "Employeuse récente" depuis le "2026-01-01"
* Quand je consulte sa situation au "2026-06-01"
* Alors l'employeuse à cette date est "Employeuse récente"

## Règle: Après une rupture, l'utilisateur n'est plus conseiller numérique jusqu'à un nouveau contrat

### Scénario: Entre une rupture et le contrat suivant

* Étant donné un utilisateur avec une affectation active chez "Employeuse déclarée"
* Et ce même utilisateur employé par "Employeuse sortante" du "2024-01-01" à sa rupture le "2025-06-30"
* Et ce même utilisateur employé par "Employeuse entrante" depuis le "2025-09-01"
* Quand je consulte sa situation au "2025-07-15"
* Alors l'employeuse à cette date est "Employeuse déclarée"
* Et il n'est pas conseiller numérique à cette date

### Scénario: Dès le début du contrat suivant

* Étant donné un utilisateur employé par "Employeuse sortante" du "2024-01-01" à sa rupture le "2025-06-30"
* Et ce même utilisateur employé par "Employeuse entrante" depuis le "2025-09-01"
* Quand je consulte sa situation au "2025-09-01"
* Alors l'employeuse à cette date est "Employeuse entrante"
* Et il est conseiller numérique à cette date

## Règle: Sans contrat à la date, l'employeuse courante fait foi

### Scénario: Un utilisateur sans aucun contrat

* Étant donné un utilisateur avec une affectation active chez "Employeuse déclarée"
* Quand je consulte sa situation au "2026-06-01"
* Alors l'employeuse à cette date est "Employeuse déclarée"
* Et il n'est pas conseiller numérique à cette date

### Scénario: Un utilisateur sans employeuse

* Étant donné un utilisateur sans employeuse connue
* Quand je consulte sa situation au "2026-06-01"
* Alors il n'a pas d'employeuse à cette date
* Et il n'est pas conseiller numérique à cette date
