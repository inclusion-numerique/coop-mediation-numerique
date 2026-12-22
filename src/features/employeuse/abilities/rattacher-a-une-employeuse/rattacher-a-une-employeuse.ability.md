# Fonctionnalité: Rattacher un utilisateur à son employeuse

Écriture unique de l'employeuse, partagée par le choix Sirene à l'inscription,
l'import par SIRET et les claims ProConnect. Rattacher, c'est affirmer
l'employeur **courant**.

## Règle: Le rattachement pose une affectation active

### Scénario: Un utilisateur sans employeuse

* Étant donné une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Quand je le rattache à "Association des tests"
* Alors il est rattaché à "Association des tests"
* Et son rattachement à "Association des tests" est actif

### Scénario: Rattacher deux fois à la même employeuse ne crée qu'un rattachement

* Étant donné une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Quand je le rattache à "Association des tests"
* Et je le rattache à nouveau à "Association des tests"
* Alors il a 1 rattachement déclaré par la coop

## Règle: Un seul employeur courant à la fois

### Scénario: Changer d'employeuse clôt la précédente

* Étant donné une employeuse "Premier employeur" enregistrée avec le SIRET "12345678901234"
* Et une employeuse "Second employeur" enregistrée avec le SIRET "43210987654321"
* Et un utilisateur nouvellement inscrit
* Quand je le rattache à "Premier employeur"
* Et je le rattache à "Second employeur"
* Alors son rattachement à "Second employeur" est actif
* Et son rattachement à "Premier employeur" est terminé

## Règle: Une employeuse supprimée cède la place à la fiche principale de son SIRET

Quand l'Entrepôt fusionne deux fiches d'un même établissement, il supprime
l'une et garde l'autre, souvent la fiche principale du SIRET, sans nom
d'antenne. Le rattachement suit cette fusion : il ne ramène personne sur la
fiche supprimée, ni sur une autre antenne du même établissement. Faute de fiche
active à ce nom, la fiche supprimée est gardée plutôt que recréée en double.

### Scénario: Se rattacher à une employeuse fusionnée

* Étant donné une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et "Association des tests" a aussi une antenne "Antenne de Rennes"
* Et l'Entrepôt a fusionné "Association des tests" dans la fiche principale de son SIRET
* Et un utilisateur nouvellement inscrit
* Quand je le rattache à "Association des tests"
* Alors il est rattaché à la fiche principale de "Association des tests"

### Scénario: Une personne rattachée avant la fusion suit la fiche principale

* Étant donné une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Quand je le rattache à "Association des tests"
* Et l'Entrepôt a fusionné "Association des tests" dans la fiche principale de son SIRET
* Et je le rattache à nouveau à "Association des tests"
* Alors il est rattaché à la fiche principale de "Association des tests"
* Et son rattachement à "Association des tests" est terminé

## Règle: Les rattachements des autres sources appartiennent à l'Entrepôt

### Scénario: Une affectation du dispositif survit au rattachement déclaré

* Étant donné une employeuse "Employeuse du dispositif" enregistrée avec le SIRET "43210987654321"
* Et une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Et ce utilisateur affecté par le dispositif à "Employeuse du dispositif"
* Et ce utilisateur sous contrat avec "Employeuse du dispositif" depuis le "2024-01-01", rompu le "2026-06-30"
* Quand je le rattache à "Association des tests"
* Alors son affectation du dispositif à "Employeuse du dispositif" est toujours active

## Règle: Le dispositif fixe l'employeuse d'un conseiller numérique en poste

Tant qu'un conseiller numérique a un contrat actif, ou que sa rupture est à
venir, le dispositif reste la source de son employeuse : le SIRET saisi à
l'inscription ne le rattache pas. Il n'est rattaché qu'une fois sa dernière
rupture passée, sans contrat actif.

### Scénario: Un conseiller numérique sous contrat n'est pas rattaché au SIRET saisi

* Étant donné une employeuse "Employeuse du dispositif" enregistrée avec le SIRET "43210987654321"
* Et une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Et ce utilisateur affecté par le dispositif à "Employeuse du dispositif"
* Et ce utilisateur sous contrat avec "Employeuse du dispositif" depuis le "2024-01-01"
* Quand je le rattache à "Association des tests"
* Alors il a 0 rattachement déclaré par la coop

### Scénario: Un conseiller numérique dont la rupture est passée est rattaché au SIRET saisi

* Étant donné une employeuse "Employeuse du dispositif" enregistrée avec le SIRET "43210987654321"
* Et une employeuse "Association des tests" enregistrée avec le SIRET "12345678901234"
* Et un utilisateur nouvellement inscrit
* Et ce utilisateur affecté par le dispositif à "Employeuse du dispositif"
* Et ce utilisateur sous contrat avec "Employeuse du dispositif" depuis le "2024-01-01", rompu le "2026-06-30"
* Quand je le rattache à "Association des tests"
* Alors son rattachement à "Association des tests" est actif
