# Fonctionnalité: Réattribuer à une employeuse les activités d'une période

> Quand une personne confirme sa structure après une rupture de contrat, ses
> activités saisies sur la période rejoignent cette structure et ne comptent
> plus pour le dispositif. Une activité à distance prend la commune de la
> structure ; les CRA v1 et les activités hors de la période ne changent pas.

## Règle: Seules les activités saisies dans la période rejoignent l'employeuse

### Scénario: Les activités saisies de la période rejoignent l'employeuse, hors du dispositif

* Étant donné une activité sur place saisie le "2026-10-31" chez "Employeuse d'origine", comptée pour le dispositif
* Et une activité sur place saisie le "2026-11-01" chez "Employeuse d'origine", comptée pour le dispositif
* Et une activité à distance saisie le "2026-11-20" chez "Employeuse d'origine", hors du dispositif
* Et un CRA v1 importé le "2026-11-15" chez "Employeuse d'origine", compté pour le dispositif
* Et une activité sur place saisie le "2026-12-05" chez "Employeuse d'origine", comptée pour le dispositif
* Quand je réattribue à "Employeuse confirmée" les activités du "2026-11-01" au "2026-12-04"
* Alors l'activité du "2026-10-31" est rattachée à "Employeuse d'origine", à "Paris", pour le dispositif "oui"
* Et l'activité du "2026-11-01" est rattachée à "Employeuse confirmée", à "Paris", pour le dispositif "non"
* Et l'activité du "2026-11-20" est rattachée à "Employeuse confirmée", à "Lyon", pour le dispositif "non"
* Et l'activité du "2026-11-15" est rattachée à "Employeuse d'origine", à "Paris", pour le dispositif "oui"
* Et l'activité du "2026-12-05" est rattachée à "Employeuse d'origine", à "Paris", pour le dispositif "oui"
* Et 2 activités ont été réattribuées
