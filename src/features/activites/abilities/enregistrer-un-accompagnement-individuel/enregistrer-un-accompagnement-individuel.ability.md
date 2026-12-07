# Fonctionnalité: Enregistrer un accompagnement individuel

## Règle: Le médiateur enregistre et modifie ses accompagnements individuels

> L'accompagnement d'un bénéficiaire suivi compte pour lui, pour le médiateur
> et pour le lieu d'activité. Un accompagnement anonyme crée une personne
> anonyme rattachée à cette seule activité.

### Scénario: Le médiateur accompagne un bénéficiaire suivi à son lieu d'activité

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Quand le médiateur enregistre l'accompagnement de ce bénéficiaire à son lieu d'activité
* Alors l'enregistrement de l'accompagnement individuel réussit
* Et l'accompagnement est le premier accompagnement du bénéficiaire
* Et le bénéficiaire, le médiateur et le lieu comptent chacun 1 accompagnement

### Scénario: Le médiateur accompagne une personne anonyme à domicile

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Quand le médiateur enregistre l'accompagnement d'une personne anonyme déjà accompagnée, à domicile à Lyon
* Alors l'enregistrement de l'accompagnement individuel réussit
* Et une personne anonyme est accompagnée à Lyon, sans que ce soit son premier accompagnement

### Scénario: Le médiateur modifie la durée de son accompagnement

* Étant donné un médiateur ayant enregistré l'accompagnement de son bénéficiaire suivi
* Quand le médiateur porte la durée de cet accompagnement à 45 minutes
* Alors l'enregistrement de l'accompagnement individuel réussit
* Et l'accompagnement dure 45 minutes
* Et le bénéficiaire, le médiateur et le lieu comptent chacun 1 accompagnement

## Règle: L'accompagnement ne cite que ce qui appartient au médiateur

### Scénario: Un autre médiateur tente de modifier l'accompagnement

* Étant donné un médiateur ayant enregistré l'accompagnement de son bénéficiaire suivi
* Quand un autre médiateur porte la durée de cet accompagnement à 45 minutes
* Alors l'enregistrement de l'accompagnement individuel échoue avec "ActiviteIntrouvable"

### Scénario: Le bénéficiaire d'un autre médiateur est refusé

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Quand un autre médiateur enregistre l'accompagnement de ce bénéficiaire
* Alors l'enregistrement de l'accompagnement individuel échoue avec "BeneficiaireIntrouvable"

### Scénario: Un lieu où le médiateur n'exerce pas est refusé

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Quand le médiateur enregistre l'accompagnement de ce bénéficiaire dans un lieu qui ne lui est pas ouvert
* Alors l'enregistrement de l'accompagnement individuel échoue avec "LieuInutilisable"

### Scénario: Un atelier ne devient pas un accompagnement individuel

* Étant donné un médiateur ayant animé un atelier collectif
* Quand le médiateur enregistre cet atelier comme un accompagnement individuel
* Alors l'enregistrement de l'accompagnement individuel échoue avec "TypeDActiviteIncompatible"

## Règle: L'accompagnement fige la situation du médiateur à sa date

L'accompagnement est compté pour le dispositif conseiller numérique si le
médiateur en faisait partie le jour de l'accompagnement. Cette situation dépend
de la date de l'accompagnement, jamais du moment où il est saisi ou modifié.

### Scénario: L'accompagnement d'un conseiller numérique est compté pour le dispositif

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Et ce médiateur est conseiller numérique à toute date
* Quand le médiateur enregistre l'accompagnement de ce bénéficiaire à son lieu d'activité
* Alors l'accompagnement est compté pour le dispositif conseiller numérique

### Scénario: Modifier l'accompagnement sans changer sa date conserve sa situation

* Étant donné un médiateur conseiller numérique ayant enregistré l'accompagnement de son bénéficiaire suivi
* Et ce médiateur n'est plus conseiller numérique à aucune date
* Quand le médiateur porte la durée de cet accompagnement à 45 minutes
* Alors l'accompagnement est compté pour le dispositif conseiller numérique

### Scénario: Changer la date de l'accompagnement fige la situation à la nouvelle date

* Étant donné un médiateur conseiller numérique ayant enregistré l'accompagnement de son bénéficiaire suivi
* Et ce médiateur n'est plus conseiller numérique à aucune date
* Quand le médiateur déplace cet accompagnement au "2026-10-01"
* Alors l'accompagnement n'est pas compté pour le dispositif conseiller numérique

## Règle: L'accompagnement exige une employeuse à sa date

ProConnect est la seule source de l'employeuse : sans employeuse à la date de
l'accompagnement, le médiateur la renseigne d'abord. Un accompagnement déjà
enregistré garde l'employeuse figée à sa saisie et se modifie tant que sa date
ne change pas, et un accompagnement importé de la v1 garde toujours sa
situation.

### Scénario: Un médiateur sans employeuse ne peut pas enregistrer d'accompagnement

* Étant donné un médiateur exerçant dans un lieu, avec un bénéficiaire suivi
* Et ce médiateur n'a d'employeuse à aucune date
* Quand le médiateur enregistre l'accompagnement de ce bénéficiaire à son lieu d'activité
* Alors l'enregistrement de l'accompagnement individuel échoue avec "EmployeuseInconnue"

### Scénario: Déplacer l'accompagnement à une date sans employeuse est refusé

* Étant donné un médiateur ayant enregistré l'accompagnement de son bénéficiaire suivi
* Et ce médiateur n'a d'employeuse à aucune date
* Quand le médiateur déplace cet accompagnement au "2026-10-01"
* Alors l'enregistrement de l'accompagnement individuel échoue avec "EmployeuseInconnue"

### Scénario: Un accompagnement enregistré se modifie sans changer de date quand le médiateur n'a plus d'employeuse

* Étant donné un médiateur ayant enregistré l'accompagnement de son bénéficiaire suivi
* Et ce médiateur n'a d'employeuse à aucune date
* Quand le médiateur porte la durée de cet accompagnement à 45 minutes
* Alors l'enregistrement de l'accompagnement individuel réussit
* Et l'accompagnement dure 45 minutes

### Scénario: Un accompagnement importé de la v1 se déplace quand le médiateur n'a plus d'employeuse

* Étant donné un médiateur ayant importé de la v1 l'accompagnement de son bénéficiaire suivi
* Et ce médiateur n'a d'employeuse à aucune date
* Quand le médiateur déplace cet accompagnement au "2026-10-01"
* Alors l'enregistrement de l'accompagnement individuel réussit
